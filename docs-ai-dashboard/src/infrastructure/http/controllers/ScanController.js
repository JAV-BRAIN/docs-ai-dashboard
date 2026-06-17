import {
  InvalidModelError,
  UnsupportedFileTypeError,
  EmptyDocumentError,
  AiServiceError
} from '../../../application/errors.js';

/**
 * Translates HTTP <-> the ScanDocument use case. Reads the uploaded file
 * (put on req.file by multer) and the chosen model, then maps domain
 * errors to HTTP status codes. The use case stays framework-agnostic.
 */
export class ScanController {
  /**
   * @param {object} deps
   * @param {import('../../../application/use-cases/ScanDocument.js').ScanDocument} deps.scanDocument
   * @param {string[]} deps.allowedModels
   * @param {string} deps.defaultModel
   */
  constructor({ scanDocument, allowedModels, defaultModel }) {
    this.scanDocument = scanDocument;
    this.allowedModels = allowedModels;
    this.defaultModel = defaultModel;
  }

  // Server-driven model list so the frontend select never drifts from the backend.
  models = (_req, res) => {
    return res.json({ models: this.allowedModels, default: this.defaultModel });
  };

  scan = async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: 'A document file is required' });
    }

    const { model } = req.body ?? {};

    try {
      const result = await this.scanDocument.execute({ file: req.file, model });
      return res.json(result);
    } catch (err) {
      if (err instanceof InvalidModelError) {
        return res.status(400).json({ error: err.message });
      }
      if (err instanceof UnsupportedFileTypeError) {
        return res.status(415).json({ error: err.message });
      }
      if (err instanceof EmptyDocumentError) {
        return res.status(422).json({ error: err.message });
      }
      if (err instanceof AiServiceError) {
        return res.status(502).json({ error: err.message });
      }
      throw err;
    }
  };
}
