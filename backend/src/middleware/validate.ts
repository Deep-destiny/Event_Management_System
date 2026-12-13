import { NextFunction, Request, Response } from 'express';
import { ZodTypeAny } from 'zod';
import { ValidationError } from '../errors/AppError';

function parseWithSchema(schema: ZodTypeAny, data: unknown, next: NextFunction): unknown {
  const result = schema.safeParse(data);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    const message = firstIssue?.message || 'Invalid request payload';
    next(new ValidationError(message, result.error.flatten()));
    return undefined;
  }
  return result.data;
}

/** Validates req.body against a Zod schema and replaces req.body with parsed data. */
export function validateBody(schema: ZodTypeAny) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = parseWithSchema(schema, req.body, next);
    if (parsed !== undefined) {
      req.body = parsed;
      next();
    }
  };
}

/** Validates req.query against a Zod schema and stores parsed filters on res.locals.query. */
export function validateQuery(schema: ZodTypeAny) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const parsed = parseWithSchema(schema, req.query, next);
    if (parsed !== undefined) {
      res.locals.query = parsed;
      next();
    }
  };
}
