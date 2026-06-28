import { Router } from 'express';

/**
 * @param {object} deps
 * @param {import('../controllers/ScanController.js').ScanController} deps.scanController
 * @param {import('express').RequestHandler} deps.authenticate
 * @param {import('multer').Multer} deps.upload  Configured multer instance (memory storage).
 */
export function scanRoutes({ scanController, authenticate, upload }) {
  const router = Router();

  router.get('/models', authenticate, scanController.models);
  router.post('/', authenticate, upload.single('document'), scanController.scan);

  return router;
}
