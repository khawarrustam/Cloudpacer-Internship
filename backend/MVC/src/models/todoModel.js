/**
 * =============================================================================
 * MODEL LAYER — Todo Data Model + Business Rules (MVC Pattern)
 * =============================================================================
 * In MVC, the "Model" defines the shape of the data and handles business
 * rules/validations.
 *
 * Difference between MVC and Clean Architecture / DDD:
 * - In MVC, data and rules live in this single file using plain JavaScript
 *   objects and helper functions.
 * - In DDD, this is split into an entity, value objects, and domain errors
 *   (see backend/DDD/src/domain/todo.js).
 *
 * Where it's Connected:
 * - `createTodoObject`, `markCompleted`, `validateTitle` and the error classes
 *   are used by `src/controllers/todoController.js`.
 * =============================================================================
 */

import { randomUUID } from 'node:crypto';

// ---------------------------------------------------------------------------
// CONSTANTS: the only allowed priority values.
// ---------------------------------------------------------------------------
export const Priority = Object.freeze({
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
});

// ---------------------------------------------------------------------------
// CUSTOM ERRORS
// ---------------------------------------------------------------------------

/** A requested ID does not exist in the database (controller → 404). */
export class TodoNotFoundError extends Error {}

/** Business rule: a completed task cannot be completed again (controller → 400). */
export class TodoAlreadyCompletedError extends Error {}

/** Business rule: title must be 3–120 characters (controller → 400). */
export class InvalidTitleError extends Error {}

/** Business rule: priority must be LOW, MEDIUM, or HIGH (controller → 400). */
export class InvalidPriorityError extends Error {}

// ---------------------------------------------------------------------------
// BUSINESS LOGIC & HELPER FUNCTIONS
// ---------------------------------------------------------------------------

/**
 * Trims the title and enforces the 3-to-120-character rule.
 * Returns the cleaned title when valid.
 */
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

/**
 * Factory function for a new todo (a plain object).
 * The id and timestamps are created on the server, never by the client.
 */
export function createTodoObject(title, priority = 'MEDIUM') {
  const cleanTitle = validateTitle(title);
  const validPriority = Priority[String(priority).toUpperCase()];
  if (!validPriority) {
    throw new InvalidPriorityError('Priority must be LOW, MEDIUM, or HIGH.');
  }

  return {
    id: randomUUID(),
    title: cleanTitle,
    priority: validPriority,
    is_completed: false,
    created_at: new Date().toISOString(),
    completed_at: null,
  };
}

/**
 * Business rule for completing a todo: it may only happen once.
 * Returns the updated todo; the controller then saves it to Firestore.
 */
export function markCompleted(todo) {
  if (todo.is_completed) {
    throw new TodoAlreadyCompletedError(`Todo with ID '${todo.id}' is already completed.`);
  }
  return {
    ...todo,
    is_completed: true,
    completed_at: new Date().toISOString(),
  };
}
