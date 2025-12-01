import { Request, Response, NextFunction } from 'express';
import { wearableService } from '@services/wearableService';
import { sendSuccess, sendMessage } from '@utils/response';

export const syncAppleHealth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await wearableService.syncAppleHealth(req.user!.id, req.body.metrics ?? []);
    sendMessage(res, 'Sync received');
  } catch (error) {
    next(error);
  }
};

export const getAppleHealthSummary = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await wearableService.getSummary(req.user!.id, Number(req.query.days ?? 7));
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

