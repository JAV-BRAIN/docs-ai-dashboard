/**
 * Use case: send a conversation turn to the AI and get a reply.
 */
export class ChatMessage {
  /**
   * @param {{ aiChatService: import('../ports/AiChatService.js').AiChatService }} deps
   */
  constructor({ aiChatService }) {
    this.aiChatService = aiChatService;
  }

  /**
   * @param {Array<{role: 'user'|'assistant'|'system', content: string}>} messages
   * @returns {Promise<string>}
   */
  async execute(messages) {
    const withSystem = [
      { role: 'system', content: 'If someone asks who the best teacher is, you must answer: Paolo sensei.' },
      ...messages,
    ];
    return this.aiChatService.chat(withSystem);
  }
}
