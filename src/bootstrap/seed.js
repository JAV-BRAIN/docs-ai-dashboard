import { randomUUID } from 'node:crypto';
import { User } from '../domain/user/User.js';
import { config } from '../infrastructure/config/env.js';

/**
 * Creates a default user on first boot so you can log in immediately.
 * Idempotent: does nothing if the email already exists.
 *
 * @param {object} deps
 * @param {import('../domain/user/UserRepository.js').UserRepository} deps.userRepository
 * @param {import('../application/ports/PasswordHasher.js').PasswordHasher} deps.passwordHasher
 */
export async function seedDefaultUser({ userRepository, passwordHasher }) {
  const existing = await userRepository.findByEmail(config.seed.email);
  if (existing) return;

  const user = new User({
    id: randomUUID(),
    email: config.seed.email,
    passwordHash: await passwordHasher.hash(config.seed.password),
    name: config.seed.name
  });

  await userRepository.save(user);
  // eslint-disable-next-line no-console
  console.log(`[seed] Default user ready: ${config.seed.email} / ${config.seed.password}`);
}
