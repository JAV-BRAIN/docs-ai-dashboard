import OpenAI from 'openai';

/**
 * Adapter for AiChatService that targets LiteLLM via the OpenAI-compatible API.
 * @implements {import('../../application/ports/AiChatService.js').AiChatService}
 */
export class LiteLLMChatService {
  /**
   * @param {{ apiKey: string, baseURL: string, model: string }} options
   */
  constructor({ apiKey, baseURL, model }) {
    this.client = new OpenAI({ apiKey, baseURL });
    this.model = model;
  }

  /**
   * @param {Array<{role: 'user'|'assistant'|'system', content: string}>} messages
   * @returns {Promise<string>}
   */
  async chat(messages) {
    const completion = await this.client.chat.completions.create({
      model: this.model,
      messages,
    });
    return completion.choices[0].message.content;
  }
}
