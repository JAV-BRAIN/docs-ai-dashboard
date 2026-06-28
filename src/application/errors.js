/**
 * Application-level errors. The HTTP layer maps these to status codes,
 * but the use cases stay framework-agnostic.
 */
export class InvalidCredentialsError extends Error {
  constructor() {
    super('Invalid email or password');
    this.name = 'InvalidCredentialsError';
  }
}

/** The requested AI model is not in the allowed list. Maps to HTTP 400. */
export class InvalidModelError extends Error {
  constructor(model) {
    super(`Unsupported model: ${model}`);
    this.name = 'InvalidModelError';
  }
}

/** The uploaded file type cannot be parsed for text. Maps to HTTP 415. */
export class UnsupportedFileTypeError extends Error {
  constructor(extension) {
    super(`Unsupported file type: ${extension}`);
    this.name = 'UnsupportedFileTypeError';
  }
}

/** The document had no readable text (e.g. an empty or image-only file). Maps to HTTP 422. */
export class EmptyDocumentError extends Error {
  constructor() {
    super('The document has no readable text');
    this.name = 'EmptyDocumentError';
  }
}

/** The upstream AI service (LiteLLM) failed or returned an error. Maps to HTTP 502. */
export class AiServiceError extends Error {
  constructor(message = 'AI service request failed') {
    super(message);
    this.name = 'AiServiceError';
  }
}
