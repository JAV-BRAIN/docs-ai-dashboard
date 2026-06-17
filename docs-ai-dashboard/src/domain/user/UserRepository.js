/**
 * UserRepository — a PORT (driven side).
 *
 * The application depends on this abstraction, not on Postgres.
 * Any adapter (Postgres, in-memory, Mongo...) must honor this contract.
 *
 * JavaScript has no interfaces, so we express the contract as a base
 * class whose methods throw until an adapter implements them.
 */
export class UserRepository {
  /**
   * @param {string} _email
   * @returns {Promise<import('./User.js').User | null>}
   */
  async findByEmail(_email) {
    throw new Error('UserRepository.findByEmail not implemented');
  }

  /**
   * @param {import('./User.js').User} _user
   * @returns {Promise<void>}
   */
  async save(_user) {
    throw new Error('UserRepository.save not implemented');
  }
}
