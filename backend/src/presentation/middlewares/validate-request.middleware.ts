import { NextFunction, Request, Response } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { BadRequestError } from '../../domain/errors/app-error';

export function validateRequest(schema: AnyZodObject) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      res.locals.validated = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const details = error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        }));
        next(new BadRequestError('Validation failed', details));
        return;
      }
      next(error);
    }
  };
}
