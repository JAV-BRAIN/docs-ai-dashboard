/**
 * PasswordHasher — a PORT.
 *
 * The login use case needs to compare passwords WITHOUT knowing
 * whether the implementation is bcrypt, argon2, or anything else.
 */
export class PasswordHasher {
  /**
   * @param {string} _plain
   * @returns {Promise<string>}
   */
  async hash(_plain) {
    throw new Error('PasswordHasher.hash not implemented');
  }

  /**
   * @param {string} _plain
   * @param {string} _hash
   * @returns {Promise<boolean>}
   */
  async compare(_plain, _hash) {
    throw new Error('PasswordHasher.compare not implemented');
  }
}
