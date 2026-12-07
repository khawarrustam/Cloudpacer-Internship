/**
 * =============================================================================
 * CONTROLLER LAYER — Route Handlers & Orchestration (MVC Pattern)
 * =============================================================================
 * MVC architecture mein "Controller" central coordinator ya brain hota hai:
 * 1. Client se aane wali HTTP requests ko pakarta hai.
 * 2. View (Zod schemas) ke zariye input data validate karta hai.
 * 3. Model ke functions ko call karke business rules chalata hai.
 * 4. Database (Firestore) ke sath direct read/write operations karta hai.
 * 5. Response View (todoResponse) ke zariye client ko JSON wapis bhejta hai.
 *
 * MVC vs Clean Architecture / DDD ka Farq:
 * - MVC mein Controller DB se direct baat karta hai aur use-case ka saara
 *   workflow isi controller ke andar likha hota hai (Tightly coupled).
 * - DDD mein Controller sirf presentation layer hai; workflow Services
 *   (Application Layer) mein hota hai aur DB Repositories ke through abstract hoti hai.
 *
 * Kahan Connected Hai:
 * - Is file ka `router`: `server.js` mein `app.use('/todos', todoRouter)` se mount hota hai.
 * =============================================================================
 */

import { Router } from 'express';

import { getDb } from '../db/firebase.js';
import {
  createTodoObject,
  InvalidPriorityError,
  InvalidTitleError,
  markCompleted,
  TodoAlreadyCompletedError,
} from '../models/todoModel.js';
import { HttpError, parseBody } from '../views/httpError.js';
import { CreateTodoRequest, todoResponse } from '../views/todoViews.js';

const router = Router();
const COLLECTION = 'todos';
const LINE = '='.repeat(60);
const DASH = '-'.repeat(60);

function collection() {
  return getDb().collection(COLLECTION);
}

function logRequest(functionName, route, extra = []) {
  console.log(`\n${LINE}`);
  console.log('📥 [MVC] REQUEST RECEIVED');
  console.log(LINE);
  console.log('   📂 File    : src/controllers/todoController.js');
  console.log(`   🔧 Function: ${functionName}()`);
  console.log(`   🌐 Route   : ${route}`);
  extra.forEach((line) => console.log(line));
  console.log(DASH);
}

function notFound(todoId) {
  return new HttpError(404, `Todo with ID '${todoId}' was not found.`);
}

// ---------------------------------------------------------------------------
// ROUTES / CONTROLLER HANDLERS
// ---------------------------------------------------------------------------

router.post('/', async (req, res) => {
  const body = parseBody(CreateTodoRequest, req.body);
  logRequest('createTodo', 'POST /todos', [
    `   📝 Title   : ${body.title}`,
    `   🎯 Priority: ${body.priority}`,
  ]);
  console.log('   ➡️  STEP 1: Controller → calling Model (todoModel.js)');
  console.log('              Function: createTodoObject(title, priority)');

  let todo;
  try {
    todo = createTodoObject(body.title, body.priority);
  } catch (error) {
    if (error instanceof InvalidTitleError || error instanceof InvalidPriorityError) {
      console.log(`   ❌ ${error.constructor.name} caught in Controller!`);
      console.log(`      Detail: ${error.message}`);
      console.log(`${LINE}\n`);
      throw new HttpError(400, error.message);
    }
    throw error;
  }

  console.log('   ✅ STEP 2: Model returned new todo object');
  console.log(`              ID         : ${todo.id}`);
  console.log(`              Title      : ${todo.title}`);
  console.log(`              Priority   : ${todo.priority}`);
  console.log(`              created_at : ${todo.created_at}`);
  console.log(DASH);
  console.log('   ➡️  STEP 3: Controller → saving to Firestore DB');
  console.log(`              Collection : '${COLLECTION}'`);
  console.log(`              Document ID: ${todo.id}`);

  await collection().doc(todo.id).set(todo);

  console.log('   ✅ STEP 4: Firestore saved successfully!');
  console.log(DASH);
  console.log('   ➡️  STEP 5: Building todoResponse (View)');
  console.log('              File: src/views/todoViews.js → todoResponse');
  console.log('   📤 STEP 6: Sending Response to Client | Status: 201 Created');
  console.log(`${LINE}\n`);

  res.status(201).json(todoResponse(todo));
});

router.get('/', async (_req, res) => {
  logRequest('listTodos', 'GET /todos');
  console.log(`   ➡️  STEP 1: Controller → querying Firestore (collection='${COLLECTION}')`);
  console.log('              Method: collection().get()');

  const snapshot = await collection().get();
  const todos = snapshot.docs.map((doc) => doc.data());

  console.log(`   ✅ STEP 2: Firestore returned ${todos.length} document(s)`);
  todos.forEach((todo, index) => {
    console.log(
      `              [${index + 1}] id=${todo.id.slice(0, 8)}... | title=${todo.title} | completed=${todo.is_completed}`,
    );
  });
  console.log('   ➡️  STEP 3: Converting to todoResponse list (View)');
  console.log('   📤 STEP 4: Sending Response to Client | Status: 200 OK');
  console.log(`${LINE}\n`);

  res.json(todos.map(todoResponse));
});

router.get('/:todoId', async (req, res) => {
  const { todoId } = req.params;
  logRequest('getTodo', 'GET /todos/:todoId', [`   🆔 todo_id : ${todoId}`]);
  console.log('   ➡️  STEP 1: Controller → fetching from Firestore by ID');
  console.log(`              collection.doc('${todoId}').get()`);

  const doc = await collection().doc(todoId).get();

  if (!doc.exists) {
    console.log('   ❌ STEP 2: Document NOT FOUND in Firestore!');
    console.log('      Raising: 404 Not Found');
    console.log(`${LINE}\n`);
    throw notFound(todoId);
  }

  const data = doc.data();
  console.log('   ✅ STEP 2: Document FOUND!');
  console.log(`              title      : ${data.title}`);
  console.log(`              completed  : ${data.is_completed}`);
  console.log('   ➡️  STEP 3: Building todoResponse (View)');
  console.log('   📤 STEP 4: Sending Response | Status: 200 OK');
  console.log(`${LINE}\n`);

  res.json(todoResponse(data));
});

router.patch('/:todoId/complete', async (req, res) => {
  const { todoId } = req.params;
  logRequest('completeTodo', 'PATCH /todos/:todoId/complete', [`   🆔 todo_id : ${todoId}`]);
  console.log('   ➡️  STEP 1: Controller → fetching from Firestore by ID');

  const docRef = collection().doc(todoId);
  const doc = await docRef.get();

  if (!doc.exists) {
    console.log('   ❌ STEP 2: Document NOT FOUND! Raising 404.');
    console.log(`${LINE}\n`);
    throw notFound(todoId);
  }

  const todo = doc.data();
  console.log('   ✅ STEP 2: Document FOUND!');
  console.log(`              title        : ${todo.title}`);
  console.log(`              is_completed : ${todo.is_completed}`);
  console.log(DASH);
  console.log('   ➡️  STEP 3: Controller → calling Model (todoModel.js)');
  console.log('              Function: markCompleted(todo)');

  let updated;
  try {
    updated = markCompleted(todo);
  } catch (error) {
    if (error instanceof TodoAlreadyCompletedError) {
      console.log('   ❌ TodoAlreadyCompletedError caught!');
      console.log(`      Detail: ${error.message}`);
      console.log(`${LINE}\n`);
      throw new HttpError(400, error.message);
    }
    throw error;
  }

  console.log('   ✅ STEP 4: Model applied business rule successfully!');
  console.log(`              is_completed : ${updated.is_completed}`);
  console.log(`              completed_at : ${updated.completed_at}`);
  console.log(DASH);
  console.log('   ➡️  STEP 5: Controller → updating Firestore document');
  console.log('              docRef.update({ is_completed: true, completed_at })');

  await docRef.update({ is_completed: true, completed_at: updated.completed_at });

  console.log('   ✅ STEP 6: Firestore updated successfully!');
  console.log('   ➡️  STEP 7: Building todoResponse (View)');
  console.log('   📤 STEP 8: Sending Response | Status: 200 OK');
  console.log(`${LINE}\n`);

  res.json(todoResponse(updated));
});

router.delete('/:todoId', async (req, res) => {
  const { todoId } = req.params;
  logRequest('deleteTodo', 'DELETE /todos/:todoId', [`   🆔 todo_id : ${todoId}`]);
  console.log('   ➡️  STEP 1: Controller → checking if document exists in Firestore');

  const docRef = collection().doc(todoId);

  if (!(await docRef.get()).exists) {
    console.log('   ❌ STEP 2: Document NOT FOUND! Raising 404.');
    console.log(`${LINE}\n`);
    throw notFound(todoId);
  }

  console.log('   ✅ STEP 2: Document exists. Proceeding with delete.');
  console.log('   ➡️  STEP 3: Controller → calling docRef.delete()');

  await docRef.delete();

  console.log('   ✅ STEP 4: Firestore document deleted successfully!');
  console.log('   📤 STEP 5: Sending Response | Status: 204 No Content');
  console.log(`${LINE}\n`);

  res.status(204).end();
});

export default router;
