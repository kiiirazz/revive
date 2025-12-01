import { Response } from 'express';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export const sendSuccess = <T>(res: Response, data: T, status = 200): void => {
  res.status(status).json({ success: true, data });
};

export const sendMessage = (res: Response, message: string, status = 200): void => {
  res.status(status).json({ success: true, message });
};

