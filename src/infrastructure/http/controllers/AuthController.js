import { config } from '../../config/env.js';
import { InvalidCredentialsError } from '../../../application/errors.js';

/**
 * Translates HTTP <-> use cases. Knows about req/res; the use case does not.
 */
export class AuthController {
  /**
   * @param {object} deps
   * @param {import('../../../application/use-cases/LoginUser.js').LoginUser} deps.loginUser
   */
  constructor({ loginUser }) {
    this.loginUser = loginUser;
  }

  login = async (req, res) => {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }

    try {
      const { token, user } = await this.loginUser.execute({ email, password });

      res.cookie(config.jwt.cookieName, token, {
        httpOnly: true,                              // JS in the browser cannot read it -> mitigates XSS token theft
        sameSite: 'lax',                             // basic CSRF protection
        secure: req.secure || req.headers['x-forwarded-proto'] === 'https', // only over actual HTTPS
        maxAge: 24 * 60 * 60 * 1000
      });

      return res.json({ user });
    } catch (err) {
      if (err instanceof InvalidCredentialsError) {
        return res.status(401).json({ error: err.message });
      }
      throw err;
    }
  };

  logout = async (_req, res) => {
    res.clearCookie(config.jwt.cookieName);
    return res.status(204).end();
  };

  me = async (req, res) => {
    // req.user is set by the authenticate middleware.
    return res.json({ user: req.user });
  };
}
