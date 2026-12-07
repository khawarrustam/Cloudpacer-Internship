/**
 * PostgreSQL implementation of the TodoRepository port.
 */

import { ReminderSettings } from '../../domain/reminder.js';
import { TodoItem, TodoRepository } from '../../domain/todo.js';
import { logStep } from '../../logging.js';

const COLUMNS = `
  id, title, priority, is_completed,
  created_at, completed_at, owner_uid,
  due_at, reminder_at, reminder_email,
  reminder_sent_at, reminder_option
`;

/**
 * What: Persist TodoItem entities in a PostgreSQL table.
 * How: Parameterized SQL; `pg` returns TIMESTAMPTZ columns as Date objects.
 */
export class PostgreSQLTodoRepository extends TodoRepository {
  constructor({ pool }) {
    super();
    this.pool = pool;
  }

  async save(todo) {
    // One upsert new todo aur completed/reminder state update dono support karta hai.
    await this.pool.query(
      `
      INSERT INTO todos (${COLUMNS})
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        priority = EXCLUDED.priority,
        is_completed = EXCLUDED.is_completed,
        completed_at = EXCLUDED.completed_at,
        due_at = EXCLUDED.due_at,
        reminder_at = EXCLUDED.reminder_at,
        reminder_email = EXCLUDED.reminder_email,
        reminder_sent_at = EXCLUDED.reminder_sent_at,
        reminder_option = EXCLUDED.reminder_option
      `,
      [
        todo.id,
        todo.title.value,
        todo.priority,
        todo.isCompleted,
        todo.createdAt,
        todo.completedAt,
        todo.ownerUid,
        todo.reminder.dueAt,
        todo.reminder.reminderAt,
        todo.reminder.recipientEmail,
        todo.reminder.sentAt,
        todo.reminder.option,
      ],
    );
    logStep('Infrastructure', 'Saved todo in PostgreSQL.', 'Todo PostgreSQL mein save hua.');
  }

  async getById(todoId, ownerUid) {
    // Owner condition security ko SQL query level tak enforce karti hai.
    const { rows } = await this.pool.query(
      `SELECT ${COLUMNS} FROM todos WHERE id = $1 AND owner_uid = $2`,
      [todoId, ownerUid],
    );
    if (rows.length === 0) {
      logStep('Infrastructure', 'PostgreSQL did not find the todo.', 'PostgreSQL ko todo nahi mila.');
      return null;
    }
    logStep('Infrastructure', 'PostgreSQL found the todo.', 'PostgreSQL ko todo mil gaya.');
    return toEntity(rows[0]);
  }

  async getByOwner(ownerUid) {
    // Explicit ORDER BY list ko deterministic newest-first banata hai.
    const { rows } = await this.pool.query(
      `SELECT ${COLUMNS} FROM todos WHERE owner_uid = $1 ORDER BY created_at DESC`,
      [ownerUid],
    );
    logStep(
      'Infrastructure',
      `PostgreSQL returned ${rows.length} todo(s).`,
      `PostgreSQL ne ${rows.length} todo diye.`,
    );
    return rows.map(toEntity);
  }

  async getDueReminders(now, limit) {
    const { rows } = await this.pool.query(
      `
      SELECT ${COLUMNS} FROM todos
      WHERE is_completed = FALSE
        AND reminder_at IS NOT NULL
        AND reminder_at <= $1
        AND reminder_sent_at IS NULL
      ORDER BY reminder_at
      LIMIT $2
      `,
      [now, limit],
    );
    return rows.map(toEntity);
  }

  async delete(todoId, ownerUid) {
    // Owner condition cross-user delete ko rokti hai.
    await this.pool.query('DELETE FROM todos WHERE id = $1 AND owner_uid = $2', [todoId, ownerUid]);
    logStep('Infrastructure', 'Deleted todo from PostgreSQL.', 'Todo PostgreSQL se delete hua.');
  }
}

function toEntity(row) {
  return new TodoItem({
    id: row.id,
    title: row.title,
    priority: row.priority,
    isCompleted: row.is_completed,
    createdAt: row.created_at,
    completedAt: row.completed_at,
    ownerUid: row.owner_uid,
    reminder: ReminderSettings.restore({
      dueAt: row.due_at,
      reminderAt: row.reminder_at,
      recipientEmail: row.reminder_email,
      sentAt: row.reminder_sent_at,
      option: row.reminder_option,
    }),
  });
}
