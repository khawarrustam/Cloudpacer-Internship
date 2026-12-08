/**
 * =============================================================================
 * VIEW LAYER — Request & Response shapes (MVC Pattern)
 * =============================================================================
 * In MVC, the "View" is what the client sees. This is a REST API (no HTML
 * templates), so Zod schemas describe the request body and `todoResponse()`
 * builds the JSON. The shape matches what the React app reads
 * (frontend/src/components/TodoItem.jsx, features/todos/todosSelectors.js).
 *
 * Where it's Connected:
 * - Used by every route in `src/controllers/todoController.js`.
 * =============================================================================
 */

import { z } from 'zod';

const isoDateTime = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), { message: 'Invalid date-time' });

// ---------------------------------------------------------------------------
// REQUEST SCHEMA: body for POST /todos (sent by components/todos/AddTodoForm.jsx).
// Priority and reminder rules are checked again in the Model (todoModel.js).
// ---------------------------------------------------------------------------
export const CreateTodoRequest = z.object({
  title: z.string().min(3).max(120),
  priority: z.string().default('MEDIUM'),
  due_at: isoDateTime.nullable().default(null),
  reminder_option: z.string().default('NONE'),
  custom_reminder_at: isoDateTime.nullable().default(null),
});

function iso(value) {
  return value ? new Date(value).toISOString() : null;
}

// ---------------------------------------------------------------------------
// RESPONSE VIEW: the fixed JSON contract for a todo (an allow-list of fields;
// reminder_email stays on the server).
// ---------------------------------------------------------------------------
export function todoResponse(todo) {
  return {
    id: todo.id,
    title: todo.title,
    priority: todo.priority,
    is_completed: todo.is_completed,
    created_at: iso(todo.created_at),
    completed_at: iso(todo.completed_at),
    owner_uid: todo.owner_uid,
    due_at: iso(todo.due_at),
    reminder_at: iso(todo.reminder_at),
    reminder_sent_at: iso(todo.reminder_sent_at),
    reminder_option: todo.reminder_option,
  };
}
