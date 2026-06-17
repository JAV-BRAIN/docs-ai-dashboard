import jwt from 'jsonwebtoken';
import { TokenService } from '../../application/ports/TokenService.js';

/**
 * JWT adapter for the TokenService port.
 */
export class JwtTokenService extends TokenService {
  constructor({ secret, expiresIn }) {
    super();
    this.secret = secret;
    this.expiresIn = expiresIn;
  }

  sign(payload) {
    return jwt.sign(payload, this.secret, { expiresIn: this.expiresIn });
  }

  verify(token) {
    return jwt.verify(token, this.secret);
  }
}
