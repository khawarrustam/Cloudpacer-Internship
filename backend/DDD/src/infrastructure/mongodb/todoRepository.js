/**
 * MongoDB implementation of the TodoRepository port.
 */

import { ReminderSettings } from '../../domain/reminder.js';
import { TodoItem, TodoRepository } from '../../domain/todo.js';
import { logStep } from '../../logging.js';

const optionalIso = (value) => (value ? value.toISOString() : null);
const optionalDate = (value) => (value ? new Date(value) : null);

/**
 * What: Persist TodoItem entities as MongoDB documents.
 * How: One collection with owner_uid filtering and an owner index.
 * Dates are stored as ISO strings, the same format the Python version used.
 */
export class MongoTodoRepository extends TodoRepository {
  constructor({ collection }) {
    super();
    this.collection = collection;
  }

  async init() {
    // User todo-list filter ko faster banane ke liye owner field indexed hai.
    await this.collection.createIndex({ owner_uid: 1 });
    // Scheduler due, incomplete aur unsent reminders isi index se filter karta hai.
    await this.collection.createIndex({ reminder_at: 1, is_completed: 1, reminder_sent_at: 1 });
    return this;
  }

  async save(todo) {
    // Upsert missing ID par insert aur existing ID par latest full state replace karta hai.
    await this.collection.replaceOne({ _id: todo.id }, toDocument(todo), { upsert: true });
    logStep('Infrastructure', 'Saved todo in MongoDB.', 'Todo MongoDB mein save hua.');
  }

  async getById(todoId, ownerUid) {
    // ID akela enough nahi: owner filter authorization ko DB query tak carry karta hai.
    const document = await this.collection.findOne({ _id: todoId, owner_uid: ownerUid });
    if (!document) {
      logStep('Infrastructure', 'MongoDB did not find the todo.', 'MongoDB ko todo nahi mila.');
      return null;
    }
    logStep('Infrastructure', 'MongoDB found the todo.', 'MongoDB ko todo mil gaya.');
    return toEntity(document);
  }

  async getByOwner(ownerUid) {
    const documents = await this.collection.find({ owner_uid: ownerUid }).toArray();
    logStep(
      'Infrastructure',
      `MongoDB returned ${documents.length} todo(s).`,
      `MongoDB ne ${documents.length} todo diye.`,
    );
    return documents.map(toEntity);
  }

  async getDueReminders(now, limit) {
    const documents = await this.collection
      .find({
        is_completed: false,
        reminder_at: { $ne: null, $lte: now.toISOString() },
        reminder_sent_at: null,
      })
      .sort({ reminder_at: 1 })
      .limit(limit)
      .toArray();
    return documents.map(toEntity);
  }

  async delete(todoId, ownerUid) {
    await this.collection.deleteOne({ _id: todoId, owner_uid: ownerUid });
    logStep('Infrastructure', 'Deleted todo from MongoDB.', 'Todo MongoDB se delete hua.');
  }
}

function toDocument(todo) {
  return {
    _id: todo.id,
    title: todo.title.value,
    priority: todo.priority,
    is_completed: todo.isCompleted,
    created_at: todo.createdAt.toISOString(),
    completed_at: optionalIso(todo.completedAt),
    owner_uid: todo.ownerUid,
    due_at: optionalIso(todo.reminder.dueAt),
    reminder_at: optionalIso(todo.reminder.reminderAt),
    reminder_email: todo.reminder.recipientEmail,
    reminder_sent_at: optionalIso(todo.reminder.sentAt),
    reminder_option: todo.reminder.option,
  };
}

function toEntity(document) {
  // Restore ke waqt domain value objects stored values ko dobara validate karte hain.
  return new TodoItem({
    id: String(document._id),
    title: document.title,
    priority: document.priority,
    isCompleted: document.is_completed,
    createdAt: new Date(document.created_at),
    completedAt: optionalDate(document.completed_at),
    ownerUid: document.owner_uid,
    reminder: ReminderSettings.restore({
      dueAt: document.due_at,
      reminderAt: document.reminder_at,
      recipientEmail: document.reminder_email,
      sentAt: document.reminder_sent_at,
      option: document.reminder_option,
    }),
  });
}
