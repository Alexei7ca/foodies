import express, { Application, NextFunction, Request, Response } from 'express';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { TokenService } from '../../../src/application/ports/token-service.interface';
import { AuthenticateTokenUseCase } from '../../../src/application/use-cases/auth/authenticate-token.use-case';
import { AppError, UnauthorizedError } from '../../../src/domain/errors/app-error';
import { UserRepository } from '../../../src/domain/repositories/user-repository.interface';
import { createOptionalAuthMiddleware } from '../../../src/presentation/middlewares/auth.middleware';

const USER = {
  id: 'aaaaaaaaaaaaaaaaaaaaaaaa',
  name: 'Viewer',
  email: 'viewer@example.test',
  passwordHash: 'hash',
  avatar: null,
  token: 'valid-token',
  createdAt: new Date(),
  updatedAt: new Date(),
};

function buildApp(findById: UserRepository['findById']): Application {
  const users: UserRepository = {
    findById,
    findByEmail: vi.fn<UserRepository['findByEmail']>(),
    create: vi.fn<UserRepository['create']>(),
    updateToken: vi.fn<UserRepository['updateToken']>(),
    updateAvatar: vi.fn<UserRepository['updateAvatar']>(),
    getProfileStats: vi.fn<UserRepository['getProfileStats']>(),
  };
  const tokens: TokenService = {
    sign: () => 'unused',
    verify: (token) => {
      if (token === 'garbage') {
        throw new UnauthorizedError('Invalid or expired authentication token');
      }
      return { sub: USER.id, email: USER.email };
    },
  };

  const app = express();
  app.get(
    '/probe',
    createOptionalAuthMiddleware(new AuthenticateTokenUseCase(users, tokens)),
    (req: Request, res: Response) => {
      res.json({ userId: req.user?.id ?? null });
    },
  );
  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    res.status(error instanceof AppError ? error.statusCode : 500).json({ failed: true });
  });

  return app;
}

describe('createOptionalAuthMiddleware', () => {
  it('treats a request without Authorization as a guest', async () => {
    const findById = vi.fn<UserRepository['findById']>();

    const response = await request(buildApp(findById)).get('/probe');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ userId: null });
    expect(findById).not.toHaveBeenCalled();
  });

  it('attaches the user for a valid active token', async () => {
    const response = await request(buildApp(async () => USER))
      .get('/probe')
      .set('Authorization', 'Bearer valid-token');

    expect(response.body).toEqual({ userId: USER.id });
  });

  it.each([
    ['an unverifiable token', 'Bearer garbage'],
    ['a revoked token', 'Bearer stale-token'],
    ['a non-bearer scheme', 'Basic abc'],
    ['an empty bearer token', 'Bearer   '],
  ])('falls back to guest for %s', async (_label, header) => {
    const response = await request(buildApp(async () => USER))
      .get('/probe')
      .set('Authorization', header);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ userId: null });
  });

  it('propagates infrastructure failures instead of hiding them', async () => {
    const response = await request(
      buildApp(async () => {
        throw new Error('database unavailable');
      }),
    )
      .get('/probe')
      .set('Authorization', 'Bearer valid-token');

    expect(response.status).toBe(500);
  });
});
