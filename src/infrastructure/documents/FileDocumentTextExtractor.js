import path from 'node:path';
import { PDFParse } from 'pdf-parse';
import mammoth from 'mammoth';

import { DocumentTextExtractor } from '../../application/ports/DocumentTextExtractor.js';
import { UnsupportedFileTypeError } from '../../application/errors.js';

/**
 * Extracts plain text from uploaded .txt/.md, .pdf and .docx files.
 * Dispatch is by file extension; the heavy lifting is delegated to
 * pdf-parse and mammoth. Adding a new format means adding one branch here.
 */
export class FileDocumentTextExtractor extends DocumentTextExtractor {
  async extract({ buffer, originalname }) {
    const ext = path.extname(originalname ?? '').toLowerCase();

    switch (ext) {
      case '.txt':
      case '.md':
        return buffer.toString('utf8');

      case '.pdf': {
        // pdf-parse v2: instantiate with the binary data, then extract text.
        const { text } = await new PDFParse({ data: buffer }).getText();
        return text;
      }

      case '.docx': {
        const { value } = await mammoth.extractRawText({ buffer });
        return value;
      }

      default:
        throw new UnsupportedFileTypeError(ext || originalname);
    }
  }
}
