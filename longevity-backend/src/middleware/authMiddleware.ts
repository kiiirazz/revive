import { NextFunction, Request, Response } from 'express';
import { verifyAccessToken } from '@utils/tokens';
import { AppError } from '@utils/errors';

export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return next(new AppError('Unauthorized', 401));
  }

  try {
    const token = header.split(' ')[1];
    req.user = verifyAccessToken(token);
    next();
  } catch {
    next(new AppError('Invalid token', 401));
  }
};

export const requireRole = (roles: Array<'user' | 'admin' | 'coach'>) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      next(new AppError('Forbidden', 403));
      return;
    }
    next();
  };
};

