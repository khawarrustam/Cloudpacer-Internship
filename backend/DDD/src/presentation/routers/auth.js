/**
 * Thin HTTP routes for authentication endpoints (mounted at /auth).
 */

import { Router } from 'express';

import { createAuthController } from '../controllers/authController.js';

export function createAuthRouter(authService) {
  const controller = createAuthController(authService);
  const router = Router();

  router.post('/signup', controller.signup);
  router.post('/login', controller.login);
  router.post('/google', controller.google);
  router.post('/github', controller.github);

  return router;
}
