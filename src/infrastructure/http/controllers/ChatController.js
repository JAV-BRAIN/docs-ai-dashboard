/**
 * Driving-side controller for the AI chat API.
 */
export class ChatController {
  /**
   * @param {{ chatMessageUseCase: import('../../../application/use-cases/ChatMessage.js').ChatMessage }} deps
   */
  constructor({ chatMessageUseCase }) {
    this.chatMessageUseCase = chatMessageUseCase;
  }

  /**
   * POST /api/chat
   */
  async chat(req, res) {
    try {
      const { messages } = req.body;
      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: 'messages array required' });
      }
      const reply = await this.chatMessageUseCase.execute(messages);
      res.json({ reply });
    } catch (err) {
      console.error('Chat error:', err);
      res.status(500).json({ error: 'AI service unavailable' });
    }
  }
}
