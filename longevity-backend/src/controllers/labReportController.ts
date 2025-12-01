import { Request, Response, NextFunction } from 'express';
import { labReportService } from '@services/labReportService';
import { sendSuccess } from '@utils/response';
import { AppError } from '@utils/errors';

export const uploadLabReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      throw new AppError('File is required', 400);
    }
    const report = await labReportService.upload({
      userId: req.user!.id,
      buffer: req.file.buffer,
      mimeType: req.file.mimetype,
      originalName: req.file.originalname,
      sampleDate: req.body.sampleDate,
      labName: req.body.labName,
    });
    sendSuccess(res, report, 201);
  } catch (error) {
    next(error);
  }
};

export const listLabReports = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reports = await labReportService.listForUser(req.user!.id);
    sendSuccess(res, reports);
  } catch (error) {
    next(error);
  }
};

export const getLabReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const report = await labReportService.getById(req.user!.id, req.params.id);
    sendSuccess(res, report);
  } catch (error) {
    next(error);
  }
};

