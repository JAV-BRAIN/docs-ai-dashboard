/**
 * DocumentTextExtractor — a PORT.
 *
 * The scan use case needs the plain text of an uploaded document WITHOUT
 * knowing whether it came from a .txt, .pdf, or .docx — or which library
 * did the parsing.
 */
export class DocumentTextExtractor {
  /**
   * @param {object} file               An uploaded file descriptor.
   * @param {Buffer} file.buffer        Raw file bytes.
   * @param {string} file.originalname  Original filename (used to detect type).
   * @param {string} [file.mimetype]    MIME type reported by the client.
   * @returns {Promise<string>}         The extracted plain text.
   */
  async extract(_file) {
    throw new Error('DocumentTextExtractor.extract not implemented');
  }
}
