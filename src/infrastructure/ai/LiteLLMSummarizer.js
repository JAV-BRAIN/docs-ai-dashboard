import { AiSummarizer } from '../../application/ports/AiSummarizer.js';
import { AiServiceError } from '../../application/errors.js';

const SYSTEM_PROMPT =
  'You are a concise assistant. Summarize the user-provided document clearly in a few short ' +
  'paragraphs, capturing the main points, key facts, and any conclusions. Respond in the same ' +
  'language as the document.';

/**
 * AiSummarizer adapter backed by a LiteLLM OpenAI-compatible proxy.
 * Uses Node's native fetch (Node 18+) — no SDK dependency. The API key
 * is injected from config and never logged or returned to the caller.
 */
export class LiteLLMSummarizer extends AiSummarizer {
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

  async summarize({ text, model }) {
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
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: text }
          ]
        })
      });
    } catch {
      // Network/DNS/timeout — never surface internals (could leak the endpoint).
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

    const summary = data?.choices?.[0]?.message?.content;
    if (!summary) {
      throw new AiServiceError('AI service returned no summary');
    }

    return summary.trim();
  }
}
