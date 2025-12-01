import { Request, Response, NextFunction } from 'express';
import { profileService } from '@services/profileService';
import { sendSuccess } from '@utils/response';

export const getProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await profileService.getProfile(req.user!.id);
    sendSuccess(res, profile);
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await profileService.updateProfile(req.user!.id, req.body);
    sendSuccess(res, profile);
  } catch (error) {
    next(error);
  }
};

export const getConsents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { consent_data_sharing, consent_wearables } = await profileService.getProfile(req.user!.id);
    sendSuccess(res, { consent_data_sharing, consent_wearables });
  } catch (error) {
    next(error);
  }
};

export const updateConsents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await profileService.updateConsents(req.user!.id, req.body);
    sendSuccess(res, profile);
  } catch (error) {
    next(error);
  }
};

