import { InvalidModelError, AiServiceError } from '../../../application/errors.js';

export class ChatController {
  /**
   * @param {object} deps
   * @param {import('../../../application/use-cases/AskDocument.js').AskDocument} deps.askDocument
   */
  constructor({ askDocument }) {
    this.askDocument = askDocument;
  }

  ask = async (req, res) => {
    const { documentText, messages, model } = req.body ?? {};

    if (!documentText || typeof documentText !== 'string' || !documentText.trim()) {
      return res.status(400).json({ error: 'documentText is required' });
    }

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'messages must be a non-empty array' });
    }

    try {
      const result = await this.askDocument.execute({ documentText, messages, model });
      return res.json(result);
    } catch (err) {
      if (err instanceof InvalidModelError) {
        return res.status(400).json({ error: err.message });
      }
      if (err instanceof AiServiceError) {
        return res.status(502).json({ error: err.message });
      }
      throw err;
    }
  };
}
