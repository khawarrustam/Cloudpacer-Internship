/**
 * =============================================================================
 * CONTROLLER LAYER — Route Handlers & Orchestration (MVC Pattern)
 * =============================================================================
 * MVC architecture mein "Controller" central coordinator ya brain hota hai:
 * 1. Client se aane wali HTTP requests ko pakarta hai (sirf logged-in users:
 *    `requireAuth` middleware pehle chalta hai aur `req.user` set karta hai).
 * 2. View (Zod schemas) ke zariye input data validate karta hai.
 * 3. Model ke functions ko call karke business rules chalata hai.
 * 4. Sequelize `Todo` model ke zariye PostgreSQL mein read/write karta hai.
 *    Har query `owner_uid = req.user.uid` se filter hoti hai: koi user doosre
 *    user ka todo na dekh sakta hai na badal sakta hai.
 * 5. Response View (todoResponse) ke zariye client ko JSON wapis bhejta hai.
 *
 * MVC vs Clean Architecture / DDD ka Farq:
 * - MVC mein Controller database (yahan Sequelize model) se direct baat karta hai
 *   aur use-case ka saara workflow isi controller ke andar likha hota hai.
 * - DDD mein Controller sirf presentation layer hai; workflow Services
 *   (Application Layer) mein hota hai aur DB Repositories ke through abstract hoti hai.
 *
 * Kahan Connected Hai:
 * - Is file ka `router`: `server.js` mein `app.use('/todos', todoRouter)` se mount hota hai.
 * =============================================================================
 */

import { Router } from 'express';

import { sequelize } from '../db/sequelize.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { Todo } from '../models/Todo.js';
import {
  createTodoObject,
  InvalidPriorityError,
  InvalidReminderError,
  InvalidTitleError,
  markCompleted,
  TodoAlreadyCompletedError,
} from '../models/todoModel.js';
import { HttpError, parseBody } from '../views/httpError.js';
import { CreateTodoRequest, todoResponse } from '../views/todoViews.js';

const router = Router();
const LINE = '='.repeat(60);
const DASH = '-'.repeat(60);

// The id column is a PostgreSQL UUID. A non-UUID id can never exist, so we answer
// 404 immediately instead of letting PostgreSQL reject the value with an error.
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Every todo route requires a logged-in user.
router.use(requireAuth);

function logRequest(functionName, route, user, extra = []) {
  console.log(`\n${LINE}`);
  console.log('📥 [MVC] REQUEST RECEIVED');
  console.log(LINE);
  console.log('   📂 File    : src/controllers/todoController.js');
  console.log(`   🔧 Function: ${functionName}()`);
  console.log(`   🌐 Route   : ${route}`);
  console.log(`   👤 User    : ${user.uid}`);
  extra.forEach((line) => console.log(line));
  console.log(DASH);
}

function notFound(todoId) {
  return new HttpError(404, `Todo with ID '${todoId}' was not found.`);
}

function assertValidId(todoId) {
  if (!UUID_PATTERN.test(todoId)) {
    console.log('   ❌ Not a valid UUID, so it cannot exist. Raising 404.');
    console.log(`${LINE}\n`);
    throw notFound(todoId);
  }
}

// ---------------------------------------------------------------------------
// ROUTES / CONTROLLER HANDLERS
// ---------------------------------------------------------------------------

router.post('/', async (req, res) => {
  const body = parseBody(CreateTodoRequest, req.body);
  logRequest('createTodo', 'POST /todos', req.user, [
    `   📝 Title   : ${body.title}`,
    `   🎯 Priority: ${body.priority}`,
    `   ⏰ Due     : ${body.due_at ?? 'none'} | Reminder: ${body.reminder_option}`,
  ]);
  console.log('   ➡️  STEP 1: Controller → calling Model (todoModel.js)');
  console.log('              Function: createTodoObject({...})');

  let todo;
  try {
    todo = createTodoObject({
      title: body.title,
      priority: body.priority,
      ownerUid: req.user.uid,
      ownerEmail: req.user.email,
      dueAt: body.due_at,
      reminderOption: body.reminder_option,
      customReminderAt: body.custom_reminder_at,
    });
  } catch (error) {
    if (
      error instanceof InvalidTitleError
      || error instanceof InvalidPriorityError
      || error instanceof InvalidReminderError
    ) {
      console.log(`   ❌ ${error.constructor.name} caught in Controller!`);
      console.log(`      Detail: ${error.message}`);
      console.log(`${LINE}\n`);
      throw new HttpError(400, error.message);
    }
    throw error;
  }

  console.log('   ✅ STEP 2: Model returned new todo object');
  console.log(`              ID         : ${todo.id}`);
  console.log(`              Reminder at: ${todo.reminder_at?.toISOString() ?? 'none'}`);
  console.log(DASH);
  console.log('   ➡️  STEP 3: Controller → saving with Sequelize');
  console.log('              Todo.create(todo)  →  INSERT INTO todos ...');

  // ── Sequelize ──────────────────────────────────────────────────────────────
  //   Todo.create(todo)
  // ── Actual SQL sent to PostgreSQL (captured with LOG_SQL=true) ──────────────
  //   INSERT INTO "todos" ("id","owner_uid","title","priority","is_completed","created_at",
  //                        "completed_at","due_at","reminder_option","reminder_at",
  //                        "reminder_email","reminder_sent_at")
  //   VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
  //   RETURNING "id","owner_uid","title","priority","is_completed","created_at",
  //             "completed_at","due_at","reminder_option","reminder_at",
  //             "reminder_email","reminder_sent_at";
  //   -- $1..$12 are sent separately from the SQL (bound values), so user input
  //   -- can never change the query. Example: $1 = 'f9e8d7c6-...', $3 = 'Learn SQL'.
  // ── Same thing in simple SQL ───────────────────────────────────────────────
  //   INSERT INTO todos (id, owner_uid, title, priority, ...)
  //   VALUES ('f9e8d7c6-...', 'a1b2c3d4-...', 'Learn SQL', 'HIGH', ...)
  //   RETURNING *;
  const saved = await Todo.create(todo);

  console.log('   ✅ STEP 4: PostgreSQL saved the row!');
  console.log('   📤 STEP 5: Sending todoResponse (View) | Status: 201 Created');
  console.log(`${LINE}\n`);

  res.status(201).json(todoResponse(saved.toJSON()));
});

router.get('/', async (req, res) => {
  logRequest('listTodos', 'GET /todos', req.user);
  console.log('   ➡️  STEP 1: Controller → querying PostgreSQL with Sequelize');
  console.log("              Todo.findAll({ where: { owner_uid }, order: [['created_at', 'DESC']] })");

  // ── Sequelize ──────────────────────────────────────────────────────────────
  //   Todo.findAll({ where: { owner_uid: req.user.uid }, order: [['created_at', 'DESC']] })
  // ── Actual SQL sent to PostgreSQL ──────────────────────────────────────────
  //   SELECT "id", "owner_uid", "title", "priority", "is_completed", "created_at",
  //          "completed_at", "due_at", "reminder_option", "reminder_at",
  //          "reminder_email", "reminder_sent_at"
  //   FROM "todos" AS "Todo"
  //   WHERE "Todo"."owner_uid" = 'a1b2c3d4-0000-4000-8000-000000000001'
  //   ORDER BY "Todo"."created_at" DESC;
  // ── Same thing in simple SQL ───────────────────────────────────────────────
  //   SELECT * FROM todos
  //   WHERE owner_uid = 'a1b2c3d4-0000-4000-8000-000000000001'
  //   ORDER BY created_at DESC;
  //   -- Fast because of the index todos_owner_created_idx (owner_uid, created_at).
  const rows = await Todo.findAll({
    where: { owner_uid: req.user.uid },
    order: [['created_at', 'DESC']],
  });
  const todos = rows.map((row) => row.toJSON());

  console.log(`   ✅ STEP 2: PostgreSQL returned ${todos.length} row(s) for this user`);
  console.log('   📤 STEP 3: Sending todoResponse list (View) | Status: 200 OK');
  console.log(`${LINE}\n`);

  res.json(todos.map(todoResponse));
});

router.get('/:todoId', async (req, res) => {
  const { todoId } = req.params;
  logRequest('getTodo', 'GET /todos/:todoId', req.user, [`   🆔 todo_id : ${todoId}`]);
  assertValidId(todoId);
  console.log('   ➡️  STEP 1: Todo.findOne({ where: { id, owner_uid } })');

  // ── Sequelize ──────────────────────────────────────────────────────────────
  //   Todo.findOne({ where: { id: todoId, owner_uid: req.user.uid } })
  // ── Actual SQL sent to PostgreSQL ──────────────────────────────────────────
  //   SELECT "id", "owner_uid", "title", "priority", "is_completed", "created_at",
  //          "completed_at", "due_at", "reminder_option", "reminder_at",
  //          "reminder_email", "reminder_sent_at"
  //   FROM "todos" AS "Todo"
  //   WHERE "Todo"."id" = 'f9e8d7c6-0000-4000-8000-000000000002'
  //     AND "Todo"."owner_uid" = 'a1b2c3d4-0000-4000-8000-000000000001';
  // ── Same thing in simple SQL ───────────────────────────────────────────────
  //   SELECT * FROM todos
  //   WHERE id = 'f9e8d7c6-...' AND owner_uid = 'a1b2c3d4-...';
  //   -- No LIMIT is added because "id" is the primary key (at most one row).
  //   -- The owner_uid condition means another user's todo returns 0 rows -> 404.
  const row = await Todo.findOne({ where: { id: todoId, owner_uid: req.user.uid } });

  if (!row) {
    console.log("   ❌ STEP 2: Not found for this user (missing, or another user's). 404.");
    console.log(`${LINE}\n`);
    throw notFound(todoId);
  }

  console.log('   ✅ STEP 2: Row FOUND! Sending todoResponse | Status: 200 OK');
  console.log(`${LINE}\n`);
  res.json(todoResponse(row.toJSON()));
});

router.patch('/:todoId/complete', async (req, res) => {
  const { todoId } = req.params;
  logRequest('completeTodo', 'PATCH /todos/:todoId/complete', req.user, [`   🆔 todo_id : ${todoId}`]);
  assertValidId(todoId);
  console.log('   ➡️  STEP 1: Controller → starting a transaction');
  console.log('              SELECT ... FOR UPDATE locks this row, so two requests');
  console.log('              cannot complete the same todo at the same time.');

  // Managed transaction: COMMIT if the callback finishes, ROLLBACK if it throws.
  // ── Sequelize ──────────────────────────────────────────────────────────────
  //   sequelize.transaction(async (transaction) => {
  //     Todo.findOne({ where: { id, owner_uid }, transaction, lock: transaction.LOCK.UPDATE })
  //     row.update({ is_completed: true, completed_at }, { transaction })
  //   })
  // ── Actual SQL sent to PostgreSQL (4 statements) ───────────────────────────
  //   START TRANSACTION;
  //   SELECT "id", "owner_uid", "title", "priority", "is_completed", "created_at",
  //          "completed_at", "due_at", "reminder_option", "reminder_at",
  //          "reminder_email", "reminder_sent_at"
  //   FROM "todos" AS "Todo"
  //   WHERE "Todo"."id" = 'f9e8d7c6-0000-4000-8000-000000000002'
  //     AND "Todo"."owner_uid" = 'a1b2c3d4-0000-4000-8000-000000000001'
  //   FOR UPDATE;
  //   UPDATE "todos" SET "is_completed"=$1,"completed_at"=$2 WHERE "id" = $3
  //   COMMIT;
  //   -- (ROLLBACK; instead of COMMIT if the todo is missing or already completed)
  // ── Same thing in simple SQL ───────────────────────────────────────────────
  //   BEGIN;
  //   SELECT * FROM todos WHERE id = 'f9e8d7c6-...' AND owner_uid = 'a1b2c3d4-...' FOR UPDATE;
  //   UPDATE todos SET is_completed = true, completed_at = now() WHERE id = 'f9e8d7c6-...';
  //   COMMIT;
  //   -- FOR UPDATE locks this row: a second request for the same todo WAITS here
  //   -- until COMMIT, then sees is_completed = true and gets 400.
  const updated = await sequelize.transaction(async (transaction) => {
    const row = await Todo.findOne({
      where: { id: todoId, owner_uid: req.user.uid },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!row) {
      console.log('   ❌ STEP 2: Not found for this user! 404 (transaction rolls back).');
      console.log(`${LINE}\n`);
      throw notFound(todoId);
    }

    console.log('   ✅ STEP 2: Row FOUND and locked!');
    console.log('   ➡️  STEP 3: Controller → Model markCompleted(todo)');

    let completed;
    try {
      completed = markCompleted(row.toJSON());
    } catch (error) {
      if (error instanceof TodoAlreadyCompletedError) {
        console.log('   ❌ TodoAlreadyCompletedError caught! (transaction rolls back)');
        console.log(`${LINE}\n`);
        throw new HttpError(400, error.message);
      }
      throw error;
    }

    console.log('   ➡️  STEP 4: row.update(...)  →  UPDATE todos SET is_completed = true ...');
    // Actual SQL:  UPDATE "todos" SET "is_completed"=$1,"completed_at"=$2 WHERE "id" = $3
    // Simple SQL:  UPDATE todos SET is_completed = true, completed_at = now() WHERE id = 'f9e8d7c6-...';
    // (Sequelize only sends the columns that changed.)
    await row.update(
      { is_completed: true, completed_at: completed.completed_at },
      { transaction },
    );
    return row.toJSON();
  });

  console.log('   ✅ STEP 5: Transaction committed! Status: 200 OK');
  console.log(`${LINE}\n`);
  res.json(todoResponse(updated));
});

router.delete('/:todoId', async (req, res) => {
  const { todoId } = req.params;
  logRequest('deleteTodo', 'DELETE /todos/:todoId', req.user, [`   🆔 todo_id : ${todoId}`]);
  assertValidId(todoId);
  console.log('   ➡️  STEP 1: Todo.destroy({ where: { id, owner_uid } })');
  console.log('              One DELETE statement; it returns how many rows it removed.');

  // ── Sequelize ──────────────────────────────────────────────────────────────
  //   Todo.destroy({ where: { id: todoId, owner_uid: req.user.uid } })
  // ── Actual SQL sent to PostgreSQL ──────────────────────────────────────────
  //   DELETE FROM "todos"
  //   WHERE "id" = 'f9e8d7c6-0000-4000-8000-000000000002'
  //     AND "owner_uid" = 'a1b2c3d4-0000-4000-8000-000000000001'
  // ── Same thing in simple SQL ───────────────────────────────────────────────
  //   DELETE FROM todos WHERE id = 'f9e8d7c6-...' AND owner_uid = 'a1b2c3d4-...';
  //   -- PostgreSQL replies "DELETE 1" or "DELETE 0"; Sequelize returns that number.
  const deletedCount = await Todo.destroy({ where: { id: todoId, owner_uid: req.user.uid } });

  if (deletedCount === 0) {
    console.log('   ❌ STEP 2: Nothing deleted (missing, or another user\'s). 404.');
    console.log(`${LINE}\n`);
    throw notFound(todoId);
  }

  console.log('   ✅ STEP 2: Row deleted! Status: 204 No Content');
  console.log(`${LINE}\n`);
  res.status(204).end();
});

export default router;
