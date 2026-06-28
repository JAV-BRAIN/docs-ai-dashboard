import { AiChat } from '../../application/ports/AiChat.js';
import { AiServiceError } from '../../application/errors.js';

const SYSTEM_TEMPLATE =
  'You are a helpful assistant. Answer questions about the document below.\n' +
  'Be concise and accurate. Respond in the same language as the user question.\n\n' +
  '--- DOCUMENT START ---\n{documentText}\n--- DOCUMENT END ---';

export class LiteLLMChat extends AiChat {
  /**
   * @param {object} cfg
   * @param {string} cfg.baseUrl
   * @param {string} cfg.apiKey
   */
  constructor({ baseUrl, apiKey }) {
    super();
    this.endpoint = `${baseUrl.replace(/\/+$/, '')}/v1/chat/completions`;
    this.apiKey = apiKey;
  }

  async ask({ documentText, messages, model }) {
    const system = SYSTEM_TEMPLATE.replace('{documentText}', documentText);

    let res;
    try {
      res = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          messages: [{ role: 'system', content: system }, ...messages]
        })
      });
    } catch {
      throw new AiServiceError('Could not reach the AI service');
    }

    if (!res.ok) {
      throw new AiServiceError(`AI service returned ${res.status}`);
    }

    let data;
    try {
      data = await res.json();
    } catch {
      throw new AiServiceError('AI service returned an invalid response');
    }

    const answer = data?.choices?.[0]?.message?.content;
    if (!answer) {
      throw new AiServiceError('AI service returned no answer');
    }

    return answer.trim();
  }
}
