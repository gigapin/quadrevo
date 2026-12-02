import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../core/errors/app-error.ts';

function toAppError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof ZodError) {
    return new AppError('validation');
  }

  if (error instanceof Error && 'type' in error) {
    if (error.type === 'entity.parse.failed') {
      return new AppError('malformed-json');
    }

    if (error.type === 'entity.too.large') {
      return new AppError('body-too-large');
    }
  }

  return new AppError('unknown-error');
}

const errorHandler: ErrorRequestHandler = (error: unknown, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  const problem = toAppError(error);
  res.status(problem.status).type('application/problem+json').json(problem.toJson(req.path));
};

export default errorHandler;
