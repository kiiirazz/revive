import { Request, Response, NextFunction } from 'express';
import { biomarkerService } from '@services/biomarkerService';
import { sendSuccess } from '@utils/response';

export const listBiomarkers = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const biomarkers = await biomarkerService.listCanonical();
    sendSuccess(res, biomarkers);
  } catch (error) {
    next(error);
  }
};

export const getBiomarkerTimeline = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await biomarkerService.getTimeline(req.user!.id, req.params.marker, {
      startDate: req.query.start as string | undefined,
      endDate: req.query.end as string | undefined,
    });
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

export const getSummary = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const summary = await biomarkerService.getSummary(req.user!.id);
    sendSuccess(res, summary);
  } catch (error) {
    next(error);
  }
};

