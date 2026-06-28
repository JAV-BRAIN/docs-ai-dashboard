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
        const { text } = await new PDFParse({ data: buffer }).getText();
        // pdf-parse v2 adds "-- N of N --" separators even on image-only PDFs.
        // Strip them before the empty-content check in the use case.
        const clean = text.replace(/--\s*\d+\s*of\s*\d+\s*--/g, '').trim();
        return clean;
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
