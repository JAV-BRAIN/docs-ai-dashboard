import { config } from '../../config/env.js';

/**
 * Guards protected routes. Reads the JWT from the httpOnly cookie,
 * verifies it via the TokenService, and attaches the user to req.
 *
 * @param {object} deps
 * @param {import('../../../application/ports/TokenService.js').TokenService} deps.tokenService
 * @param {object} [opts]
 * @param {boolean} [opts.redirect] - redirect to "/" instead of 401 (for page routes)
 */
export function makeAuthenticate({ tokenService }, { redirect = false } = {}) {
  return (req, res, next) => {
    const token = req.cookies?.[config.jwt.cookieName];

    const deny = () =>
      redirect ? res.redirect('/') : res.status(401).json({ error: 'Not authenticated' });

    if (!token) return deny();

    try {
      const payload = tokenService.verify(token);
      req.user = { id: payload.sub, email: payload.email };
      return next();
    } catch {
      res.clearCookie(config.jwt.cookieName);
      return deny();
    }
  };
}
