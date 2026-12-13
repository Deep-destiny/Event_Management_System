import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { authenticate } from '../../src/middleware/authenticate';
import { authorizeAdmin } from '../../src/middleware/authorizeAdmin';
import { ForbiddenError, UnauthorizedError } from '../../src/errors/AppError';
import { env } from '../../src/config/env';

describe('Auth middlewares (unit)', () => {
  const makeRes = () => ({} as Response);

  it('rejects requests without Authorization header with UnauthorizedError', () => {
    const req = { headers: {} } as Request;
    const next = jest.fn() as NextFunction;

    authenticate(req, makeRes(), next);

    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });

  it('rejects requests with invalid JWT with UnauthorizedError', () => {
    const req = { headers: { authorization: 'Bearer invalid.token.here' } } as Request;
    const next = jest.fn() as NextFunction;

    authenticate(req, makeRes(), next);

    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });

  it('attaches decoded user onto req.user for valid JWT', () => {
    const token = jwt.sign({ sub: 'u1', email: 'a@b.com', role: 'user' }, env.JWT_SECRET);
    const req = { headers: { authorization: `Bearer ${token}` } } as Request;
    const next = jest.fn() as NextFunction;

    authenticate(req, makeRes(), next);

    expect(req.user).toEqual({ id: 'u1', email: 'a@b.com', role: 'user' });
    expect(next).toHaveBeenCalledWith();
  });

  it('authorizeAdmin rejects non-admin users with ForbiddenError', () => {
    const req = { user: { id: 'u1', email: 'a@b.com', role: 'user' } } as unknown as Request;
    const next = jest.fn() as NextFunction;

    authorizeAdmin(req, makeRes(), next);

    expect(next).toHaveBeenCalledWith(expect.any(ForbiddenError));
  });

  it('authorizeAdmin allows admin users', () => {
    const req = { user: { id: 'a1', email: 'admin@b.com', role: 'admin' } } as unknown as Request;
    const next = jest.fn() as NextFunction;

    authorizeAdmin(req, makeRes(), next);

    expect(next).toHaveBeenCalledWith();
  });
});
