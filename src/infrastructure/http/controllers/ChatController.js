import { InvalidModelError, EmptyDocumentError, AiServiceError } from '../../../application/errors.js';

/**
 * ChatController — driving adapter.
 *
 * Translates HTTP requests into ChatAboutDocument calls and maps application
 * errors to status codes. Keeps Express specifics out of the use case.
 */
export class ChatController {
  constructor({ chatAboutDocument }) {
    this.chatAboutDocument = chatAboutDocument;
  }

  chat = async (req, res) => {
    const { documentText, messages, model } = req.body ?? {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'messages array required' });
    }
    try {
      const reply = await this.chatAboutDocument.execute({ documentText, messages, model });
      return res.json({ reply });
    } catch (err) {
      if (err instanceof InvalidModelError) return res.status(400).json({ error: err.message });
      if (err instanceof EmptyDocumentError) return res.status(422).json({ error: err.message });
      if (err instanceof AiServiceError) return res.status(502).json({ error: err.message });
      throw err;
    }
  };
}
