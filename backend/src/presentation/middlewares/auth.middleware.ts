import { NextFunction, Request, RequestHandler, Response } from 'express';
import { AuthenticateTokenUseCase } from '../../application/use-cases/auth/authenticate-token.use-case';
import { UnauthorizedError } from '../../domain/errors/app-error';

const BEARER_PREFIX = 'Bearer ';

export function createAuthMiddleware(
  authenticateTokenUseCase: AuthenticateTokenUseCase,
): RequestHandler {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith(BEARER_PREFIX)) {
        throw new UnauthorizedError('Missing or invalid Authorization header');
      }

      const token = authHeader.slice(BEARER_PREFIX.length).trim();
      if (!token) {
        throw new UnauthorizedError('Missing authentication token');
      }

      req.user = await authenticateTokenUseCase.execute(token);
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function createOptionalAuthMiddleware(
  authenticateTokenUseCase: AuthenticateTokenUseCase,
): RequestHandler {
  const authenticate = createAuthMiddleware(authenticateTokenUseCase);

  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.headers.authorization) {
      next();
      return;
    }

    void authenticate(req, res, (error?: unknown) => {
      if (error instanceof UnauthorizedError) {
        req.user = undefined;
        next();
        return;
      }

      next(error);
    });
  };
}
