import jwt, { SignOptions } from 'jsonwebtoken';
import { AuthTokenPayload, TokenService } from '../../application/ports/token-service.interface';
import { UnauthorizedError } from '../../domain/errors/app-error';

export class JwtTokenService implements TokenService {
  constructor(
    private readonly secret: string,
    private readonly expiresIn: SignOptions['expiresIn'],
  ) {}

  sign(payload: AuthTokenPayload): string {
    return jwt.sign(payload, this.secret, { expiresIn: this.expiresIn });
  }

  verify(token: string): AuthTokenPayload {
    try {
      const decoded = jwt.verify(token, this.secret);
      if (
        typeof decoded === 'object' &&
        decoded !== null &&
        typeof decoded.sub === 'string' &&
        typeof decoded.email === 'string'
      ) {
        return { sub: decoded.sub, email: decoded.email };
      }
      throw new UnauthorizedError('Invalid authentication token payload');
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        throw error;
      }
      throw new UnauthorizedError('Invalid or expired authentication token');
    }
  }
}
