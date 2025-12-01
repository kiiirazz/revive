import { NextFunction, Request, Response } from 'express';
import { AppError } from '@utils/errors';
import { subscriptionService } from '@services/subscriptionService';

const tierPriority = ['basic', 'pro', 'coach'] as const;

export const requireSubscription = (minimumTier: 'basic' | 'pro' | 'coach') => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      next(new AppError('Unauthorized', 401));
      return;
    }

    const subscription = await subscriptionService.getSubscription(req.user.id);
    if (!subscription) {
      next(new AppError('No active subscription', 402));
      return;
    }

    const currentIndex = tierPriority.indexOf(subscription.tier);
    const requiredIndex = tierPriority.indexOf(minimumTier);

    if (currentIndex < requiredIndex) {
      next(new AppError('Upgrade required', 402));
      return;
    }

    req.user.subscriptionTier = subscription.tier;
    next();
  };
};

