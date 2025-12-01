import { Request, Response, NextFunction } from 'express';
import { authService } from '@services/authService';
import { sendSuccess, sendMessage } from '@utils/response';
import { logger } from '@config/logger';

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.register(req.body);
    sendSuccess(res, result, 201);
  } catch (error) {
    logger.error('Registration failed', { error });
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.login(req.body.email, req.body.password);
    sendSuccess(res, result);
  } catch (error) {
    logger.error('Login failed', { error });
    next(error);
  }
};

export const refresh = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.refresh(req.body.refreshToken);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await authService.logout(req.user!.id);
    sendMessage(res, 'Logged out');
  } catch (error) {
    next(error);
  }
};

