import { Router } from 'express';

/**
 * @param {object} deps
 * @param {import('../controllers/ChatController.js').ChatController} deps.chatController
 * @param {import('express').RequestHandler} deps.authenticate
 */
export function chatRoutes({ chatController, authenticate }) {
  const router = Router();

  router.post('/', authenticate, chatController.chat);

  return router;
}
