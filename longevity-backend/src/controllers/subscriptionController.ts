import { Request, Response, NextFunction } from 'express';
import { subscriptionService } from '@services/subscriptionService';
import { sendSuccess } from '@utils/response';

export const verifyReceipt = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await subscriptionService.upsertAppleReceipt(req.user!.id, req.body.receiptData);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
};

export const getStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await subscriptionService.getEntitlements(req.user!.id);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
};

