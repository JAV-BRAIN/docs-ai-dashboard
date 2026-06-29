import { AiChatService } from '../../application/ports/AiChatService.js';
import { AiServiceError } from '../../application/errors.js';

/**
 * LiteLLMChatService — driven adapter.
 *
 * Talks to an OpenAI-compatible LiteLLM proxy over native fetch and returns
 * the assistant reply. All network and protocol failures are normalized into
 * AiServiceError so the application layer stays provider-agnostic.
 */
export class LiteLLMChatService extends AiChatService {
  constructor({ baseUrl, apiKey }) {
    super();
    this.endpoint = `${baseUrl.replace(/\/+$/, '')}/v1/chat/completions`;
    this.apiKey = apiKey;
  }

  async chat({ messages, model }) {
    let res;
    try {
      res = await fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.apiKey}` },
        body: JSON.stringify({ model, messages, temperature: 0.3 })
      });
    } catch {
      throw new AiServiceError('Could not reach the AI service');
    }
    if (!res.ok) throw new AiServiceError(`AI service returned ${res.status}`);
    let data;
    try {
      data = await res.json();
    } catch {
      throw new AiServiceError('AI service returned an invalid response');
    }
    const content = data?.choices?.[0]?.message?.content;
    if (!content) throw new AiServiceError('AI service returned no content');
    return content.trim();
  }
}
