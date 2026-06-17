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
