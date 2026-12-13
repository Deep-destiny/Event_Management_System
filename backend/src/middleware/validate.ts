import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';
import { ValidationError } from '../errors/AppError';

/** Validates req.body against a Zod schema and replaces req.body with parsed data. */
export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const firstIssue = result.error.issues[0];
      const message = firstIssue?.message || 'Invalid request payload';
      next(new ValidationError(message, result.error.flatten()));
      return;
    }
    req.body = result.data;
    next();
  };
}
