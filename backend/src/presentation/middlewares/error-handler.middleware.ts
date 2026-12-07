import { Prisma } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { ENV } from '../../config/env';
import { AppError } from '../../domain/errors/app-error';
import { logger } from '../../infrastructure/logging/logger';

export function errorHandlerMiddleware(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      status: 'error',
      code: error.code,
      message: error.message,
      ...(error.details !== undefined ? { details: error.details } : {}),
    });
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      status: 'error',
      code: 'VALIDATION_ERROR',
      message: 'Validation failed',
      details: error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      res.status(409).json({
        status: 'error',
        code: 'CONFLICT',
        message: 'A record with the provided unique field already exists',
      });
      return;
    }

    if (error.code === 'P2025') {
      res.status(404).json({
        status: 'error',
        code: 'NOT_FOUND',
        message: 'Requested record was not found',
      });
      return;
    }
  }

  logger.error('Unhandled application error', error);

  res.status(500).json({
    status: 'error',
    code: 'INTERNAL_SERVER_ERROR',
    message:
      ENV.NODE_ENV === 'production'
        ? 'Internal server error'
        : error instanceof Error
          ? error.message
          : 'Internal server error',
  });
}
