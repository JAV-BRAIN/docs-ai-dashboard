import { InvalidModelError, EmptyDocumentError } from '../errors.js';

/**
 * ScanDocument — application use case.
 *
 * Orchestrates two ports: extract the text from an uploaded document, then
 * summarize it with the AI. Pure logic — no multer, no pdf-parse, no HTTP.
 * This is exactly why it can be tested in isolation with fakes.
 */
export class ScanDocument {
  /**
   * @param {object} deps
   * @param {import('../ports/DocumentTextExtractor.js').DocumentTextExtractor} deps.documentTextExtractor
   * @param {import('../ports/AiSummarizer.js').AiSummarizer} deps.aiSummarizer
   * @param {string[]} deps.allowedModels  Whitelist of selectable models.
   * @param {string} deps.defaultModel     Model used when none is provided.
   */
  constructor({ documentTextExtractor, aiSummarizer, allowedModels, defaultModel }) {
    this.documentTextExtractor = documentTextExtractor;
    this.aiSummarizer = aiSummarizer;
    this.allowedModels = allowedModels;
    this.defaultModel = defaultModel;
  }

  /**
   * @param {object} params
   * @param {object} params.file    The uploaded file descriptor (buffer + originalname + mimetype).
   * @param {string} [params.model] The requested model; falls back to the default.
   * @returns {Promise<{ summary: string, model: string, filename: string, charCount: number }>}
   */
  async execute({ file, model }) {
    // Validate the model BEFORE touching the file or the AI: fail fast and cheap.
    const chosenModel = model ?? this.defaultModel;
    if (!this.allowedModels.includes(chosenModel)) {
      throw new InvalidModelError(chosenModel);
    }

    const text = await this.documentTextExtractor.extract(file);
    if (!text || !text.trim()) {
      // Covers empty files and image-only PDFs with no embedded text.
      throw new EmptyDocumentError();
    }

    const summary = await this.aiSummarizer.summarize({ text, model: chosenModel });

    return {
      summary,
      model: chosenModel,
      filename: file.originalname,
      charCount: text.length,
      documentText: text
    };
  }
}
