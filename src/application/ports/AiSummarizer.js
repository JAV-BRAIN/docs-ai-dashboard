/**
 * AiSummarizer — a PORT.
 *
 * The scan use case needs to turn text into a summary WITHOUT knowing
 * whether the implementation is LiteLLM, OpenAI directly, a local model,
 * or a fake in tests.
 */
export class AiSummarizer {
  /**
   * @param {object} params
   * @param {string} params.text   The document text to summarize.
   * @param {string} params.model  The model identifier to use.
   * @returns {Promise<string>}    The summary text.
   */
  async summarize(_params) {
    throw new Error('AiSummarizer.summarize not implemented');
  }
}
