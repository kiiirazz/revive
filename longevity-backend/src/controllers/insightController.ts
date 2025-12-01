import { Request, Response, NextFunction } from 'express';
import { insightService } from '@services/insightService';
import { sendSuccess, sendMessage } from '@utils/response';

export const listInsights = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const insights = await insightService.listInsights(req.user!.id);
    sendSuccess(res, insights);
  } catch (error) {
    next(error);
  }
};

export const listRecommendations = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const recommendations = await insightService.listRecommendations(req.user!.id);
    sendSuccess(res, recommendations);
  } catch (error) {
    next(error);
  }
};

export const generateInsights = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const insights = await insightService.generateForUser(req.user!.id);
    sendSuccess(res, insights, 201);
  } catch (error) {
    next(error);
  }
};

export const dismissInsight = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await insightService.dismissInsight(req.user!.id, req.params.id);
    sendMessage(res, 'Insight dismissed');
  } catch (error) {
    next(error);
  }
};

