import { NextFunction, Request, Response } from 'express';
import { AppError } from '@utils/errors';
import { logger } from '@config/logger';

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const message = err instanceof AppError ? err.message : 'Internal server error';
  const details =
    err instanceof AppError
      ? err.details
      : {
          error: err.message,
        };

  if (statusCode >= 500) {
    logger.error(err.message, { stack: err.stack, details });
  } else {
    logger.warn(err.message, { details });
  }

  res.status(statusCode).json({
    success: false,
    message,
    details,
  });
};

