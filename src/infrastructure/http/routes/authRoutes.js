import { Router } from 'express';

/**
 * @param {object} deps
 * @param {import('../controllers/AuthController.js').AuthController} deps.authController
 * @param {import('express').RequestHandler} deps.authenticate
 */
export function authRoutes({ authController, authenticate }) {
  const router = Router();

  router.post('/login', authController.login);
  router.post('/logout', authController.logout);
  router.get('/me', authenticate, authController.me);

  return router;
}
