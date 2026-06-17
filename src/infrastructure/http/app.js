import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { authRoutes } from './routes/authRoutes.js';
import { chatRoutes } from './routes/chatRoutes.js';
import { makeAuthenticate } from './middleware/authenticate.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, '../../../public');

/**
 * Builds the Express app from already-wired dependencies (the container).
 * Keeping construction separate from process start makes the app testable.
 *
 * @param {object} deps
 * @param {import('./controllers/AuthController.js').AuthController} deps.authController
 * @param {import('./controllers/ChatController.js').ChatController} deps.chatController
 * @param {import('../../application/ports/TokenService.js').TokenService} deps.tokenService
 */
export function createApp({ authController, chatController, tokenService }) {
  const app = express();

  app.use(express.json());
  app.use(cookieParser());

  // Page guard: redirect to login instead of returning JSON 401.
  const authenticatePage = makeAuthenticate({ tokenService }, { redirect: true });
  const authenticateApi = makeAuthenticate({ tokenService });

  // --- API ---
  app.use('/api/auth', authRoutes({ authController, authenticate: authenticateApi }));
  app.use('/api/chat', chatRoutes({ chatController, authenticate: authenticateApi }));
  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

  // --- Pages ---
  // Login page (public).
  app.get('/', (_req, res) => res.sendFile(path.join(publicDir, 'login.html')));

  // Dashboard (protected) — guarded server-side before serving the HTML.
  app.get('/dashboard', authenticatePage, (_req, res) =>
    res.sendFile(path.join(publicDir, 'dashboard.html'))
  );

  // Static assets (css/js). Served after page routes so "/" stays the login.
  app.use(express.static(publicDir));

  return app;
}
