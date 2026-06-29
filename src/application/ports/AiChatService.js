/**
 * AiChatService — driven port.
 *
 * Sends a chat conversation (system + user/assistant messages) to an AI
 * provider and returns the assistant's reply. The application depends on this
 * abstraction, never on a concrete HTTP client.
 */
export class AiChatService {
  /**
   * @param {object} _params
   * @param {Array<{ role: string, content: string }>} _params.messages
   * @param {string} _params.model
   * @returns {Promise<string>}
   */
  async chat(_params) {
    throw new Error('AiChatService.chat not implemented');
  }
}
