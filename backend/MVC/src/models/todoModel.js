/**
 * =============================================================================
 * MODEL LAYER — Todo business rules (MVC Pattern)
 * =============================================================================
 * In MVC, the "Model" defines the shape of the data and handles business
 * rules/validations. The table shape lives in `Todo.js` (Sequelize); the rules
 * live here as small pure functions that are easy to test.
 *
 * Difference between MVC and Clean Architecture / DDD:
 * - In MVC, rules are plain functions on plain objects in one file.
 * - In DDD, the same rules are an entity and value objects
 *   (see backend/DDD/src/domain/todo.js and reminder.js).
 *
 * Where it's Connected:
 * - `createTodoObject`, `markCompleted` and the error classes are used by
 *   `src/controllers/todoController.js`.
 * - `Priority` and `ReminderOption` are used by the Sequelize model `Todo.js`.
 *
 * SQL: this file sends NO SQL. It only builds and checks plain objects.
 * The object from `createTodoObject()` becomes SQL in the controller:
 *   Todo.create(createTodoObject(...))  →
 *   INSERT INTO "todos" ("id","owner_uid","title","priority","is_completed","created_at",
 *     "completed_at","due_at","reminder_option","reminder_at","reminder_email","reminder_sent_at")
 *   VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING ...;
 * `markCompleted()` returns the fields the controller saves with `row.update(...)`:
 *   UPDATE "todos" SET "is_completed"=$1,"completed_at"=$2 WHERE "id" = $3
 * The full queries are written next to each call in `todoController.js`.
 * =============================================================================
 */

import { randomUUID } from 'node:crypto';

// ---------------------------------------------------------------------------
// CONSTANTS
// ---------------------------------------------------------------------------
export const Priority = Object.freeze({ LOW: 'LOW', MEDIUM: 'MEDIUM', HIGH: 'HIGH' });

export const ReminderOption = Object.freeze({
  NONE: 'NONE',
  ONE_MINUTE: '1_MINUTE',
  ONE_HOUR: '1_HOUR',
  ONE_DAY: '1_DAY',
  THREE_DAYS: '3_DAYS',
  CUSTOM: 'CUSTOM',
});

const MINUTE = 60 * 1000;
const REMINDER_OFFSETS_MS = {
  [ReminderOption.ONE_MINUTE]: MINUTE,
  [ReminderOption.ONE_HOUR]: 60 * MINUTE,
  [ReminderOption.ONE_DAY]: 24 * 60 * MINUTE,
  [ReminderOption.THREE_DAYS]: 3 * 24 * 60 * MINUTE,
};

// An ISO date string must end with Z or an offset like +05:00.
const TIMEZONE_SUFFIX = /(Z|[+-]\d{2}:?\d{2})$/i;

// ---------------------------------------------------------------------------
// CUSTOM ERRORS (the controller turns each one into an HTTP status)
// ---------------------------------------------------------------------------

/** A requested todo does not exist for this user (controller → 404). */
export class TodoNotFoundError extends Error {}

/** Business rule: a completed task cannot be completed again (controller → 400). */
export class TodoAlreadyCompletedError extends Error {}

/** Business rule: title must be 3–120 characters (controller → 400). */
export class InvalidTitleError extends Error {}

/** Business rule: priority must be LOW, MEDIUM, or HIGH (controller → 400). */
export class InvalidPriorityError extends Error {}

/** Business rule: due date / reminder times are not valid (controller → 400). */
export class InvalidReminderError extends Error {}

// ---------------------------------------------------------------------------
// BUSINESS RULES
// ---------------------------------------------------------------------------

/** Trims the title and enforces the 3-to-120-character rule. */
export function validateTitle(title) {
  const clean = typeof title === 'string' ? title.trim() : '';
  if (clean.length < 3) {
    throw new InvalidTitleError('Title must be at least 3 characters long.');
  }
  if (clean.length > 120) {
    throw new InvalidTitleError('Title cannot exceed 120 characters.');
  }
  return clean;
}

/** Returns the canonical uppercase priority, or throws. */
export function validatePriority(priority) {
  const valid = Priority[String(priority ?? 'MEDIUM').toUpperCase()];
  if (!valid) {
    throw new InvalidPriorityError('Priority must be LOW, MEDIUM, or HIGH.');
  }
  return valid;
}

/** Parses an ISO date string that includes a timezone, or throws. */
function parseDate(value) {
  if (typeof value === 'string' && TIMEZONE_SUFFIX.test(value.trim())) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return date;
    }
  }
  throw new InvalidReminderError('Dates must include a timezone.');
}

/**
 * Works out the due date and reminder time from the user's choice.
 * Rules: a reminder needs a due date; the due date must be in the future;
 * the reminder must be in the future and before the due date.
 */
export function buildReminder({ dueAt, reminderOption = 'NONE', customReminderAt, recipientEmail, now = new Date() }) {
  const option = String(reminderOption).toUpperCase();
  if (!Object.values(ReminderOption).includes(option)) {
    throw new InvalidReminderError('Select a valid reminder option.');
  }

  if (!dueAt) {
    if (option !== ReminderOption.NONE) {
      throw new InvalidReminderError('Select a due date before adding a reminder.');
    }
    return { due_at: null, reminder_option: 'NONE', reminder_at: null, reminder_email: null };
  }

  const due = parseDate(dueAt);
  if (due <= now) {
    throw new InvalidReminderError('Due date must be in the future.');
  }
  if (option === ReminderOption.NONE) {
    return { due_at: due, reminder_option: 'NONE', reminder_at: null, reminder_email: null };
  }

  let reminderAt;
  if (option === ReminderOption.CUSTOM) {
    if (!customReminderAt) {
      throw new InvalidReminderError('Select a custom reminder date and time.');
    }
    reminderAt = parseDate(customReminderAt);
  } else {
    reminderAt = new Date(due.getTime() - REMINDER_OFFSETS_MS[option]);
  }

  if (reminderAt >= due) {
    throw new InvalidReminderError('Reminder must be before the due date.');
  }
  if (reminderAt <= now) {
    throw new InvalidReminderError('Reminder time must be in the future; choose a later due date.');
  }

  return {
    due_at: due,
    reminder_option: option,
    reminder_at: reminderAt,
    reminder_email: String(recipientEmail).trim().toLowerCase(),
  };
}

/**
 * Factory for a new todo (a plain object ready for `Todo.create()`).
 * The id, owner and timestamps come from the server, never from the client body.
 */
export function createTodoObject({
  title,
  priority = 'MEDIUM',
  ownerUid,
  ownerEmail,
  dueAt = null,
  reminderOption = 'NONE',
  customReminderAt = null,
}) {
  return {
    id: randomUUID(),
    owner_uid: ownerUid,
    title: validateTitle(title),
    priority: validatePriority(priority),
    is_completed: false,
    created_at: new Date(),
    completed_at: null,
    reminder_sent_at: null,
    ...buildReminder({ dueAt, reminderOption, customReminderAt, recipientEmail: ownerEmail }),
  };
}

/**
 * Business rule for completing a todo: it may only happen once.
 * Returns a NEW object (the original is not changed).
 */
export function markCompleted(todo) {
  if (todo.is_completed) {
    throw new TodoAlreadyCompletedError(`Todo with ID '${todo.id}' is already completed.`);
  }
  return { ...todo, is_completed: true, completed_at: new Date() };
}

/** True when an open todo's unsent reminder time has arrived. */
export function reminderIsDue(todo, now = new Date()) {
  return Boolean(
    !todo.is_completed && todo.reminder_at && todo.reminder_email
    && !todo.reminder_sent_at && new Date(todo.reminder_at) <= now,
  );
}
