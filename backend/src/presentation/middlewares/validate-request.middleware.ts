import { NextFunction, Request, RequestHandler, Response } from 'express';
import { AnyZodObject, z, ZodError } from 'zod';
import { BadRequestError } from '../../domain/errors/app-error';

export interface RequestValidator<T extends AnyZodObject> {
  schema: T;
  middleware: RequestHandler;
  read(req: Request): z.output<T>;
}

export function createRequestValidator<T extends AnyZodObject>(schema: T): RequestValidator<T> {
  const validated = new WeakMap<Request, z.output<T>>();

  const middleware = (req: Request, _res: Response, next: NextFunction): void => {
    try {
      validated.set(
        req,
        schema.parse({
          body: req.body,
          query: req.query,
          params: req.params,
        }),
      );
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

  const read = (req: Request): z.output<T> => {
    const input = validated.get(req);

    if (input === undefined) {
      throw new Error('Request input was read before validation');
    }

    return input;
  };

  return { schema, middleware, read };
}

export function validateRequest(schema: AnyZodObject): RequestHandler {
  return createRequestValidator(schema).middleware;
}
