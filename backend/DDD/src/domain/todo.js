/**
 * Todo business rules, entity, value objects, and repository contract.
 */

import { randomUUID } from 'node:crypto';

import { ReminderSettings } from './reminder.js';

/** Parent error for todo business-rule failures. */
export class DomainError extends Error {
  constructor(message) {
    super(message);
    this.name = this.constructor.name;
  }
}

/** Raised when a todo title is too short or too long. */
export class InvalidTaskTitleError extends DomainError {}

/** Raised when a priority is not LOW, MEDIUM, or HIGH. */
export class InvalidPriorityError extends DomainError {}

/** Raised when an already completed todo is completed again. */
export class TaskAlreadyCompletedError extends DomainError {}

/** Raised when the requested user's todo does not exist. */
export class TodoNotFoundError extends DomainError {}

/** Supported todo priority values. */
export const Priority = Object.freeze({
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
});

/** Return the canonical uppercase priority or throw. */
export function toPriority(value) {
  const priority = Priority[String(value ?? '').toUpperCase()];
  if (!priority) {
    throw new InvalidPriorityError('Priority must be LOW, MEDIUM, or HIGH.');
  }
  return priority;
}

/**
 * What: An always-valid todo title.
 * How: Trim text and enforce the shared 3-to-120-character rule.
 */
export class TaskTitle {
  constructor(value) {
    // Title ko entity mein enter hote hi clean aur valid banate hain. Baad
    // mein har layer safely assume kar sakti hai ke title valid hai.
    const cleanTitle = String(value ?? '').trim();
    if (cleanTitle.length < 3) {
      throw new InvalidTaskTitleError('Title must have at least 3 characters.');
    }
    if (cleanTitle.length > 120) {
      throw new InvalidTaskTitleError('Title cannot exceed 120 characters.');
    }
    this.value = cleanTitle;
    Object.freeze(this);
  }
}

/** Main todo entity containing data and completion business rules. */
export class TodoItem {
  constructor({
    id,
    title,
    priority,
    isCompleted,
    createdAt,
    ownerUid,
    completedAt = null,
    reminder = new ReminderSettings(),
  }) {
    this.id = id;
    this.title = title instanceof TaskTitle ? title : new TaskTitle(title);
    this.priority = toPriority(priority);
    this.isCompleted = Boolean(isCompleted);
    this.createdAt = createdAt;
    this.ownerUid = ownerUid;
    this.completedAt = completedAt;
    this.reminder = reminder;
  }

  /** Create a new valid, incomplete todo with a unique ID and UTC time. */
  static create({ title, priority, ownerUid, ownerEmail, dueAt, reminderOption, customReminderAt }) {
    // ID/time client se nahi lete; server consistent trusted values banata hai.
    return new TodoItem({
      id: randomUUID(),
      title: new TaskTitle(title),
      priority: toPriority(priority),
      isCompleted: false,
      createdAt: new Date(),
      ownerUid,
      reminder: ReminderSettings.create({
        dueAt,
        option: reminderOption,
        customReminderAt,
        recipientEmail: ownerEmail,
      }),
    });
  }

  /** Apply the one-time completion business rule. */
  complete() {
    // Completion ka rule route ya database mein nahi, entity ke andar hai.
    if (this.isCompleted) {
      throw new TaskAlreadyCompletedError('Todo is already completed.');
    }
    this.isCompleted = true;
    this.completedAt = new Date();
  }

  /** True only when this incomplete todo needs an email now. */
  reminderIsDue(now) {
    return !this.isCompleted && this.reminder.isDue(now);
  }

  /** Record successful reminder delivery inside the entity. */
  markReminderSent(sentAt) {
    this.reminder.markSent(sentAt);
  }
}

/**
 * What: Persistence operations required by todo use cases (a "port").
 * How: Infrastructure adapters implement this contract for each database.
 */
export class TodoRepository {
  /** Create a todo or save its latest state. */
  async save(_todo) {
    throw new Error('Not implemented');
  }

  /** Resolve to one owned todo, or null when not found. */
  async getById(_todoId, _ownerUid) {
    throw new Error('Not implemented');
  }

  /** Resolve to all todos belonging to one authenticated user. */
  async getByOwner(_ownerUid) {
    throw new Error('Not implemented');
  }

  /** Resolve to incomplete, unsent reminders due at or before `now`. */
  async getDueReminders(_now, _limit) {
    throw new Error('Not implemented');
  }

  /** Delete one todo only for its owner. */
  async delete(_todoId, _ownerUid) {
    throw new Error('Not implemented');
  }
}
