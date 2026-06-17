/**
 * Integration tests — LiteLLM connectivity.
 *
 * These tests hit the real LiteLLM endpoint. They are skipped automatically
 * when LITELLM_BASE_URL or LITELLM_API_KEY are not set so that CI unit runs
 * are unaffected.
 *
 * Run manually:
 *   LITELLM_BASE_URL=https://... LITELLM_API_KEY=sk-... npm run test:integration
 *
 * Or via docker-compose if the .env file is present:
 *   npm run test:integration
 */

import { LiteLLMSummarizer } from '../../src/infrastructure/ai/LiteLLMSummarizer.js';
import { LiteLLMChat } from '../../src/infrastructure/ai/LiteLLMChat.js';
import dotenv from 'dotenv';

dotenv.config();

const BASE_URL = process.env.LITELLM_BASE_URL ?? '';
const API_KEY = process.env.LITELLM_API_KEY ?? '';
const MODEL = process.env.LITELLM_MODEL ?? 'gpt-4o-mini';

const configured = BASE_URL.length > 0 && API_KEY.length > 0;
const maybeIt = configured ? it : it.skip;

const SAMPLE_TEXT =
  'Artificial intelligence is the simulation of human intelligence processes by machines, ' +
  'especially computer systems. Key applications include natural language processing, ' +
  'image recognition, and autonomous vehicles.';

describe('LiteLLM — connection', () => {
  maybeIt('GET /health returns 200 from the proxy', async () => {
    const url = `${BASE_URL.replace(/\/+$/, '')}/health`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${API_KEY}` }
    });
    expect(res.status).toBe(200);
  });

  maybeIt('GET /v1/models lists at least one model', async () => {
    const url = `${BASE_URL.replace(/\/+$/, '')}/v1/models`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${API_KEY}` }
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body.data)).toBe(true);
    expect(body.data.length).toBeGreaterThan(0);
  });
});

describe('LiteLLMSummarizer — integration', () => {
  let summarizer;

  beforeAll(() => {
    summarizer = new LiteLLMSummarizer({ baseUrl: BASE_URL, apiKey: API_KEY });
  });

  maybeIt('returns a non-empty summary', async () => {
    const summary = await summarizer.summarize({ text: SAMPLE_TEXT, model: MODEL });
    expect(typeof summary).toBe('string');
    expect(summary.trim().length).toBeGreaterThan(10);
  }, 30_000);

  maybeIt('throws AiServiceError on a bad API key', async () => {
    const badSummarizer = new LiteLLMSummarizer({ baseUrl: BASE_URL, apiKey: 'invalid-key' });
    await expect(
      badSummarizer.summarize({ text: SAMPLE_TEXT, model: MODEL })
    ).rejects.toMatchObject({ name: 'AiServiceError' });
  }, 30_000);
});

describe('LiteLLMChat — integration', () => {
  let chat;

  beforeAll(() => {
    chat = new LiteLLMChat({ baseUrl: BASE_URL, apiKey: API_KEY });
  });

  maybeIt('answers a question about the document', async () => {
    const answer = await chat.ask({
      documentText: SAMPLE_TEXT,
      messages: [{ role: 'user', content: 'What are the key applications mentioned?' }],
      model: MODEL
    });
    expect(typeof answer).toBe('string');
    expect(answer.trim().length).toBeGreaterThan(10);
  }, 30_000);

  maybeIt('handles multi-turn conversation', async () => {
    const answer = await chat.ask({
      documentText: SAMPLE_TEXT,
      messages: [
        { role: 'user', content: 'What is AI?' },
        { role: 'assistant', content: 'AI is the simulation of human intelligence by machines.' },
        { role: 'user', content: 'Give me one example application.' }
      ],
      model: MODEL
    });
    expect(typeof answer).toBe('string');
    expect(answer.trim().length).toBeGreaterThan(5);
  }, 30_000);

  maybeIt('throws AiServiceError on a bad API key', async () => {
    const badChat = new LiteLLMChat({ baseUrl: BASE_URL, apiKey: 'invalid-key' });
    await expect(
      badChat.ask({
        documentText: SAMPLE_TEXT,
        messages: [{ role: 'user', content: 'Hello' }],
        model: MODEL
      })
    ).rejects.toMatchObject({ name: 'AiServiceError' });
  }, 30_000);
});
