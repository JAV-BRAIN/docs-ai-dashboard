import express from 'express';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { authRoutes } from './routes/authRoutes.js';
import { scanRoutes } from './routes/scanRoutes.js';
import { chatRoutes } from './routes/chatRoutes.js';
import { makeAuthenticate } from './middleware/authenticate.js';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, '../../../public');

/**
 * Builds the Express app from already-wired dependencies (the container).
 * Keeping construction separate from process start makes the app testable.
 *
 * @param {object} deps
 * @param {import('./controllers/AuthController.js').AuthController} deps.authController
 * @param {import('../../application/ports/TokenService.js').TokenService} deps.tokenService
 */
export function createApp({ authController, scanController, chatController, tokenService }) {
  const app = express();

  app.use(express.json());
  app.use(cookieParser());

  // In-memory uploads: the buffer is parsed and discarded, never written to disk.
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_UPLOAD_BYTES }
  });

  // Page guard: redirect to login instead of returning JSON 401.
  const authenticatePage = makeAuthenticate({ tokenService }, { redirect: true });
  const authenticateApi = makeAuthenticate({ tokenService });

  // --- API ---
  app.use('/api/auth', authRoutes({ authController, authenticate: authenticateApi }));
  app.use('/api/scan', scanRoutes({ scanController, authenticate: authenticateApi, upload }));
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

  // Centralized error handler: keep responses JSON (not Express' default HTML)
  // and translate multer's upload errors to proper status codes.
  app.use((err, _req, res, _next) => {
    if (err instanceof multer.MulterError) {
      const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      return res.status(status).json({ error: err.message });
    }
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
