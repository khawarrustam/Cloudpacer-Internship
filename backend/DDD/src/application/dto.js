/**
 * Application input and output DTOs used by the use cases.
 *
 * Input DTOs presentation se use case tak simple data le jati hain. Output
 * DTOs use case ka result presentation ko deti hain; in mein Express/Zod nahi hai.
 * Each factory returns a frozen plain object.
 */

/** Data needed by the application layer to create one todo. */
export function createTodoInput({
  title,
  priority,
  ownerUid,
  ownerEmail,
  dueAt,
  reminderOption,
  customReminderAt,
}) {
  return Object.freeze({
    title,
    priority,
    ownerUid,
    ownerEmail,
    dueAt: dueAt ?? null,
    reminderOption,
    customReminderAt: customReminderAt ?? null,
  });
}

/** Todo ID plus owner ID used for secure complete/delete actions. */
export function todoActionInput(todoId, ownerUid) {
  return Object.freeze({ todoId, ownerUid });
}

/** Signup data passed from the HTTP route to the auth service. */
export function signupInput({ email, password, displayName }) {
  return Object.freeze({ email, password, displayName });
}

/** Login credentials passed to the auth service. */
export function loginInput({ email, password }) {
  return Object.freeze({ email, password });
}

/** Google ID token passed from the HTTP route to the auth service. */
export function googleLoginInput(credential) {
  return Object.freeze({ credential });
}

/** Short-lived GitHub OAuth code passed to the auth use case. */
export function githubLoginInput(code) {
  return Object.freeze({ code });
}

/** Authenticated user data returned to the presentation layer. */
export function authOutput(uid, email, token) {
  return Object.freeze({ uid, email, token });
}

function optionalIso(value) {
  return value ? value.toISOString() : null;
}

/**
 * Database-independent todo data returned by application services.
 * Domain Date objects become JSON-friendly ISO strings here; keys stay
 * snake_case because they are the public API contract.
 */
export function todoOutput(todo) {
  return Object.freeze({
    id: todo.id,
    title: todo.title.value,
    priority: todo.priority,
    is_completed: todo.isCompleted,
    created_at: todo.createdAt.toISOString(),
    completed_at: optionalIso(todo.completedAt),
    owner_uid: todo.ownerUid,
    due_at: optionalIso(todo.reminder.dueAt),
    reminder_at: optionalIso(todo.reminder.reminderAt),
    reminder_sent_at: optionalIso(todo.reminder.sentAt),
    reminder_option: todo.reminder.option,
  });
}
