import { Router } from 'express';
import authRoutes from './authRoutes';
import profileRoutes from './profileRoutes';
import subscriptionRoutes from './subscriptionRoutes';
import labReportRoutes from './labReportRoutes';
import biomarkerRoutes from './biomarkerRoutes';
import wearableRoutes from './wearableRoutes';
import insightRoutes from './insightRoutes';

export const router = Router();

router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/subscriptions', subscriptionRoutes);
router.use('/lab-reports', labReportRoutes);
router.use('/biomarkers', biomarkerRoutes);
router.use('/wearables', wearableRoutes);
router.use('/insights', insightRoutes);

