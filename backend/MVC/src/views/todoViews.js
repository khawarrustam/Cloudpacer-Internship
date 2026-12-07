/**
 * =============================================================================
 * VIEW LAYER — Request & Response shapes (MVC Pattern)
 * =============================================================================
 * In MVC, the "View" is what the client sees. This is a REST API (no HTML
 * templates), so Zod schemas describe the request body and small functions
 * build the JSON response.
 *
 * MVC vs Clean Architecture / DDD:
 * - In MVC, these schemas handle both API validation and data transfer.
 * - In DDD, presentation schemas and application DTOs are separate.
 *
 * Where it's Connected:
 * - Used by every route in `src/controllers/todoController.js`.
 * =============================================================================
 */

import { z } from 'zod';

// ---------------------------------------------------------------------------
// REQUEST SCHEMA: body for POST /todos.
// ---------------------------------------------------------------------------
export const CreateTodoRequest = z.object({
  title: z.string().min(3).max(120),
  priority: z.string().default('MEDIUM'),
});

// ---------------------------------------------------------------------------
// RESPONSE VIEW: the fixed JSON contract for a todo.
// ---------------------------------------------------------------------------
export function todoResponse(todo) {
  return {
    id: todo.id,
    title: todo.title,
    priority: todo.priority,
    is_completed: todo.is_completed,
    created_at: todo.created_at,
    completed_at: todo.completed_at ?? null,
  };
}
