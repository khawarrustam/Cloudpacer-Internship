/**
 * Map TodoItem entities to and from Firestore REST documents.
 */

import { ReminderSettings } from '../../domain/reminder.js';
import { TodoItem } from '../../domain/todo.js';

const optionalIso = (value) => (value ? value.toISOString() : null);
const optionalDate = (value) => (value ? new Date(value) : null);

/** Convert one JavaScript value into Firestore REST format. */
function encode(value) {
  if (value === null || value === undefined) {
    return { nullValue: null };
  }
  if (typeof value === 'boolean') {
    return { booleanValue: value };
  }
  return { stringValue: String(value) };
}

/** Convert one Firestore REST value into a JavaScript value. */
function decode(value) {
  if ('nullValue' in value) return null;
  if ('booleanValue' in value) return value.booleanValue;
  return value.stringValue ?? '';
}

export function todoToDocument(todo) {
  const values = {
    id: todo.id,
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
  return {
    fields: Object.fromEntries(Object.entries(values).map(([key, value]) => [key, encode(value)])),
  };
}

export function documentToTodo(document) {
  const values = Object.fromEntries(
    Object.entries(document.fields ?? {}).map(([key, value]) => [key, decode(value)]),
  );
  return new TodoItem({
    id: values.id,
    title: values.title,
    priority: values.priority,
    isCompleted: values.is_completed,
    createdAt: new Date(values.created_at),
    completedAt: optionalDate(values.completed_at),
    ownerUid: values.owner_uid,
    reminder: ReminderSettings.restore({
      dueAt: values.due_at,
      reminderAt: values.reminder_at,
      recipientEmail: values.reminder_email,
      sentAt: values.reminder_sent_at,
      option: values.reminder_option,
    }),
  });
}
