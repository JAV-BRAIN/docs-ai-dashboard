import { InvalidCredentialsError } from '../errors.js';

/**
 * LoginUser — application use case.
 *
 * Orchestrates the domain and the ports. Pure logic: receives
 * credentials, returns a token + public user. No Express, no DB driver.
 * This is exactly why hexagonal architecture is testable in isolation.
 */
export class LoginUser {
  /**
   * @param {object} deps
   * @param {import('../../domain/user/UserRepository.js').UserRepository} deps.userRepository
   * @param {import('../ports/PasswordHasher.js').PasswordHasher} deps.passwordHasher
   * @param {import('../ports/TokenService.js').TokenService} deps.tokenService
   */
  constructor({ userRepository, passwordHasher, tokenService }) {
    this.userRepository = userRepository;
    this.passwordHasher = passwordHasher;
    this.tokenService = tokenService;
  }

  /**
   * @param {object} params
   * @param {string} params.email
   * @param {string} params.password
   * @returns {Promise<{ token: string, user: object }>}
   */
  async execute({ email, password }) {
    const user = await this.userRepository.findByEmail(email);

    // Same error whether the user is missing or the password is wrong:
    // never tell an attacker which emails exist.
    if (!user) throw new InvalidCredentialsError();

    const matches = await this.passwordHasher.compare(password, user.passwordHash);
    if (!matches) throw new InvalidCredentialsError();

    const token = this.tokenService.sign({ sub: user.id, email: user.email });
    return { token, user: user.toPublic() };
  }
}
