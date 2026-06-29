import { InvalidModelError, EmptyDocumentError } from '../errors.js';

/**
 * ChatAboutDocument — application use case.
 *
 * Grounds a chat conversation on a previously extracted document. It injects
 * the document as a system prompt and forwards the conversation to the AI
 * chat port. Pure logic — no HTTP, no provider SDK — so it can be tested in
 * isolation with fakes.
 */
export class ChatAboutDocument {
  /**
   * @param {object} deps
   * @param {import('../ports/AiChatService.js').AiChatService} deps.aiChatService
   * @param {string[]} deps.allowedModels Whitelist of selectable models.
   * @param {string} deps.defaultModel    Model used when none is provided.
   */
  constructor({ aiChatService, allowedModels, defaultModel }) {
    this.aiChatService = aiChatService;
    this.allowedModels = allowedModels;
    this.defaultModel = defaultModel;
  }

  /**
   * @param {object} params
   * @param {string} params.documentText The grounding document text.
   * @param {Array<{ role: string, content: string }>} params.messages The conversation so far.
   * @param {string} [params.model] The requested model; falls back to the default.
   * @returns {Promise<string>} The assistant reply.
   */
  async execute({ documentText, messages, model }) {
    // Validate the model BEFORE touching the AI: fail fast and cheap.
    const chosenModel = model ?? this.defaultModel;
    if (!this.allowedModels.includes(chosenModel)) {
      throw new InvalidModelError(chosenModel);
    }

    if (!documentText || !documentText.trim()) {
      throw new EmptyDocumentError();
    }

    const systemPrompt = `You are a helpful assistant that answers questions strictly based on the document below. If the answer is not in the document, say so. Respond in the same language as the user's question.\n\n--- DOCUMENT ---\n${documentText}`;
    const fullMessages = [{ role: 'system', content: systemPrompt }, ...messages];

    return await this.aiChatService.chat({ messages: fullMessages, model: chosenModel });
  }
}
