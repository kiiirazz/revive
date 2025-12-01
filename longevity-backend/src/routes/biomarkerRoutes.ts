import { Router } from 'express';
import { authenticate } from '@middleware/authMiddleware';
import { requireSubscription } from '@middleware/subscriptionGuard';
import { getBiomarkerTimeline, getSummary, listBiomarkers } from '@controllers/biomarkerController';

const router = Router();

router.use(authenticate);

router.get('/', listBiomarkers);
router.get('/summary', requireSubscription('basic'), getSummary);
router.get('/:marker/timeline', requireSubscription('pro'), getBiomarkerTimeline);

export default router;

