export class AiChat {
  /**
   * @param {object} params
   * @param {string} params.documentText  Full extracted text of the scanned document.
   * @param {{ role: 'user'|'assistant', content: string }[]} params.messages  Chat history.
   * @param {string} params.model
   * @returns {Promise<string>}
   */
  async ask({ documentText, messages, model }) {
    throw new Error('AiChat.ask must be implemented');
  }
}
