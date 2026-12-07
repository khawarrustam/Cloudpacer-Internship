/**
 * Thin protected HTTP routes for todo endpoints (mounted at /todos).
 */

import { Router } from 'express';

import { createTodoController } from '../controllers/todoController.js';
import { currentUser } from '../middleware/currentUser.js';

export function createTodoRouter({ todoService, authService }) {
  const controller = createTodoController(todoService);
  const router = Router();

  // Every todo route requires a valid Bearer token.
  router.use(currentUser(authService));

  router.get('/', controller.list);
  router.post('/', controller.create);
  router.patch('/:todoId/complete', controller.complete);
  router.delete('/:todoId', controller.remove);

  return router;
}
