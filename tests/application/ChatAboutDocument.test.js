import { jest } from '@jest/globals';
import { ChatAboutDocument } from '../../src/application/use-cases/ChatAboutDocument.js';
import { InvalidModelError, EmptyDocumentError } from '../../src/application/errors.js';

/**
 * ChatAboutDocument is verified entirely with in-memory fakes — no LiteLLM
 * HTTP call. The use case grounds a chat conversation on a previously
 * extracted document and stays framework-agnostic.
 */
describe('ChatAboutDocument', () => {
  const allowedModels = ['gpt-4o', 'gpt-4o-mini'];
  const defaultModel = 'gpt-4o';

  const documentText = 'The mitochondria is the powerhouse of the cell.';
  const messages = [{ role: 'user', content: 'What is the mitochondria?' }];

  function makeDeps(overrides = {}) {
    return {
      aiChatService: {
        chat: jest.fn(async () => 'It is the powerhouse of the cell.')
      },
      allowedModels,
      defaultModel,
      ...overrides
    };
  }

  it('passes a system message containing documentText to aiChatService', async () => {
    const deps = makeDeps();
    const useCase = new ChatAboutDocument(deps);

    await useCase.execute({ documentText, messages, model: 'gpt-4o' });

    expect(deps.aiChatService.chat).toHaveBeenCalledTimes(1);
    const callArg = deps.aiChatService.chat.mock.calls[0][0];
    expect(callArg.model).toBe('gpt-4o');
    expect(callArg.messages[0].role).toBe('system');
    expect(callArg.messages[0].content).toContain(documentText);
    // The user message is appended after the system prompt.
    expect(callArg.messages).toContainEqual(messages[0]);
  });

  it('returns the reply from aiChatService', async () => {
    const deps = makeDeps();
    const useCase = new ChatAboutDocument(deps);

    const reply = await useCase.execute({ documentText, messages, model: 'gpt-4o' });

    expect(reply).toBe('It is the powerhouse of the cell.');
  });

  it('throws EmptyDocumentError when documentText is empty, whitespace, or missing', async () => {
    const deps = makeDeps();
    const useCase = new ChatAboutDocument(deps);

    await expect(
      useCase.execute({ documentText: '', messages, model: 'gpt-4o' })
    ).rejects.toBeInstanceOf(EmptyDocumentError);

    await expect(
      useCase.execute({ documentText: '   \n\t ', messages, model: 'gpt-4o' })
    ).rejects.toBeInstanceOf(EmptyDocumentError);

    await expect(
      useCase.execute({ messages, model: 'gpt-4o' })
    ).rejects.toBeInstanceOf(EmptyDocumentError);

    expect(deps.aiChatService.chat).not.toHaveBeenCalled();
  });

  it('throws InvalidModelError for a model not in allowedModels', async () => {
    const deps = makeDeps();
    const useCase = new ChatAboutDocument(deps);

    await expect(
      useCase.execute({ documentText, messages, model: 'gpt-5-ultra' })
    ).rejects.toBeInstanceOf(InvalidModelError);

    expect(deps.aiChatService.chat).not.toHaveBeenCalled();
  });

  it('uses defaultModel when no model is provided', async () => {
    const deps = makeDeps();
    const useCase = new ChatAboutDocument(deps);

    await useCase.execute({ documentText, messages });

    const callArg = deps.aiChatService.chat.mock.calls[0][0];
    expect(callArg.model).toBe(defaultModel);
  });
});
