import { InvalidModelError } from '../errors.js';

/**
 * AskDocument — application use case.
 *
 * Sends a chat history + document context to the AI and returns an answer.
 * Stateless: the document text and message history come from the caller.
 */
export class AskDocument {
  /**
   * @param {object} deps
   * @param {import('../ports/AiChat.js').AiChat} deps.aiChat
   * @param {string[]} deps.allowedModels
   * @param {string} deps.defaultModel
   */
  constructor({ aiChat, allowedModels, defaultModel }) {
    this.aiChat = aiChat;
    this.allowedModels = allowedModels;
    this.defaultModel = defaultModel;
  }

  /**
   * @param {object} params
   * @param {string} params.documentText
   * @param {{ role: 'user'|'assistant', content: string }[]} params.messages
   * @param {string} [params.model]
   * @returns {Promise<{ answer: string, model: string }>}
   */
  async execute({ documentText, messages, model }) {
    const chosenModel = model ?? this.defaultModel;
    if (!this.allowedModels.includes(chosenModel)) {
      throw new InvalidModelError(chosenModel);
    }

    const answer = await this.aiChat.ask({ documentText, messages, model: chosenModel });

    return { answer, model: chosenModel };
  }
}
