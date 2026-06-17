import { Router } from 'express';

/**
 * @param {{ chatController: import('../controllers/ChatController.js').ChatController, authenticate: Function }} deps
 */
export function chatRoutes({ chatController, authenticate }) {
  const router = Router();
  router.post('/', authenticate, (req, res) => chatController.chat(req, res));
  return router;
}
