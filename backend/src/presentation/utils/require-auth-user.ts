import { Request } from 'express';
import { AuthUserDto } from '../../application/dtos/auth.dto';
import { UnauthorizedError } from '../../domain/errors/app-error';

export function requireAuthUser(req: Request): AuthUserDto {
  if (!req.user) {
    throw new UnauthorizedError('Authentication required');
  }

  return req.user;
}
