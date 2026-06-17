/**
 * TokenService — a PORT.
 *
 * Issues and verifies session tokens. The use case does not care
 * that the adapter happens to use JWT.
 */
export class TokenService {
  /**
   * @param {object} _payload
   * @returns {string}
   */
  sign(_payload) {
    throw new Error('TokenService.sign not implemented');
  }

  /**
   * @param {string} _token
   * @returns {object} decoded payload
   */
  verify(_token) {
    throw new Error('TokenService.verify not implemented');
  }
}
