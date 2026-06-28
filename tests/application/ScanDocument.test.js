import { jest } from '@jest/globals';
import { ScanDocument } from '../../src/application/use-cases/ScanDocument.js';
import {
  InvalidModelError,
  EmptyDocumentError,
  UnsupportedFileTypeError,
  AiServiceError
} from '../../src/application/errors.js';

/**
 * ScanDocument is verified entirely with in-memory fakes — no multer,
 * no pdf-parse, no LiteLLM HTTP call. The use case orchestrates two ports
 * (text extraction + summarization) and stays framework-agnostic.
 */
describe('ScanDocument', () => {
  const allowedModels = ['gpt-4o', 'gpt-4o-mini'];
  const defaultModel = 'gpt-4o-mini';

  const sampleFile = {
    buffer: Buffer.from('the quick brown fox'),
    originalname: 'notes.txt',
    mimetype: 'text/plain'
  };

  function makeDeps(overrides = {}) {
    return {
      documentTextExtractor: {
        extract: jest.fn(async () => 'Extracted document text that is long enough.')
      },
      aiSummarizer: {
        summarize: jest.fn(async () => 'A concise summary.')
      },
      allowedModels,
      defaultModel,
      ...overrides
    };
  }

  it('extracts text and returns the AI summary for a valid model', async () => {
    const deps = makeDeps();
    const useCase = new ScanDocument(deps);

    const result = await useCase.execute({ file: sampleFile, model: 'gpt-4o' });

    expect(deps.documentTextExtractor.extract).toHaveBeenCalledWith(sampleFile);
    expect(deps.aiSummarizer.summarize).toHaveBeenCalledWith({
      text: 'Extracted document text that is long enough.',
      model: 'gpt-4o'
    });
    expect(result).toEqual({
      summary: 'A concise summary.',
      model: 'gpt-4o',
      filename: 'notes.txt',
      charCount: 'Extracted document text that is long enough.'.length,
      documentText: 'Extracted document text that is long enough.'
    });
  });

  it('falls back to the default model when none is provided', async () => {
    const deps = makeDeps();
    const useCase = new ScanDocument(deps);

    const result = await useCase.execute({ file: sampleFile });

    expect(deps.aiSummarizer.summarize).toHaveBeenCalledWith({
      text: expect.any(String),
      model: defaultModel
    });
    expect(result.model).toBe(defaultModel);
  });

  it('rejects a model outside the allowed list', async () => {
    const deps = makeDeps();
    const useCase = new ScanDocument(deps);

    await expect(
      useCase.execute({ file: sampleFile, model: 'gpt-5-ultra' })
    ).rejects.toBeInstanceOf(InvalidModelError);

    expect(deps.documentTextExtractor.extract).not.toHaveBeenCalled();
    expect(deps.aiSummarizer.summarize).not.toHaveBeenCalled();
  });

  it('propagates UnsupportedFileTypeError from the extractor', async () => {
    const deps = makeDeps({
      documentTextExtractor: {
        extract: jest.fn(async () => {
          throw new UnsupportedFileTypeError('.png');
        })
      }
    });
    const useCase = new ScanDocument(deps);

    await expect(
      useCase.execute({ file: { ...sampleFile, originalname: 'img.png' }, model: 'gpt-4o' })
    ).rejects.toBeInstanceOf(UnsupportedFileTypeError);
    expect(deps.aiSummarizer.summarize).not.toHaveBeenCalled();
  });

  it('throws EmptyDocumentError when the extracted text is blank', async () => {
    const deps = makeDeps({
      documentTextExtractor: { extract: jest.fn(async () => '   \n\t  ') }
    });
    const useCase = new ScanDocument(deps);

    await expect(
      useCase.execute({ file: sampleFile, model: 'gpt-4o' })
    ).rejects.toBeInstanceOf(EmptyDocumentError);
    expect(deps.aiSummarizer.summarize).not.toHaveBeenCalled();
  });

  it('propagates AiServiceError from the summarizer', async () => {
    const deps = makeDeps({
      aiSummarizer: {
        summarize: jest.fn(async () => {
          throw new AiServiceError('upstream failed');
        })
      }
    });
    const useCase = new ScanDocument(deps);

    await expect(
      useCase.execute({ file: sampleFile, model: 'gpt-4o' })
    ).rejects.toBeInstanceOf(AiServiceError);
  });
});
