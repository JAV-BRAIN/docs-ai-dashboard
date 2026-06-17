import { jest } from '@jest/globals';
import { LoginUser } from '../../src/application/use-cases/LoginUser.js';
import { InvalidCredentialsError } from '../../src/application/errors.js';
import { User } from '../../src/domain/user/User.js';

/**
 * These tests prove the payoff of hexagonal architecture: the login logic
 * is verified with in-memory fakes — no Postgres, no bcrypt, no Express.
 */
describe('LoginUser', () => {
  const existingUser = new User({
    id: 'user-1',
    email: 'admin@example.com',
    passwordHash: 'hashed-secret',
    name: 'Admin'
  });

  function makeDeps(overrides = {}) {
    return {
      userRepository: {
        findByEmail: jest.fn(async (email) =>
          email === existingUser.email ? existingUser : null
        ),
        save: jest.fn()
      },
      passwordHasher: {
        hash: jest.fn(),
        compare: jest.fn(async (plain, hash) => plain === 'secret' && hash === 'hashed-secret')
      },
      tokenService: {
        sign: jest.fn(() => 'signed-token'),
        verify: jest.fn()
      },
      ...overrides
    };
  }

  it('returns a token and public user for valid credentials', async () => {
    const deps = makeDeps();
    const useCase = new LoginUser(deps);

    const result = await useCase.execute({ email: 'admin@example.com', password: 'secret' });

    expect(result.token).toBe('signed-token');
    expect(result.user).toEqual({ id: 'user-1', email: 'admin@example.com', name: 'Admin' });
    expect(result.user.passwordHash).toBeUndefined();
  });

  it('rejects an unknown email', async () => {
    const useCase = new LoginUser(makeDeps());
    await expect(
      useCase.execute({ email: 'ghost@example.com', password: 'secret' })
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
  });

  it('rejects a wrong password', async () => {
    const useCase = new LoginUser(makeDeps());
    await expect(
      useCase.execute({ email: 'admin@example.com', password: 'wrong' })
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
  });
});
