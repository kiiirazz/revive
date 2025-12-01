import { Router } from 'express';
import { authenticate } from '@middleware/authMiddleware';
import { validate } from '@middleware/validation';
import { requireSubscription } from '@middleware/subscriptionGuard';
import { appleHealthSyncSchema } from '@schemas/wearableSchemas';
import { getAppleHealthSummary, syncAppleHealth } from '@controllers/wearableController';

const router = Router();

router.use(authenticate);

router.post('/apple-health/sync', validate(appleHealthSyncSchema), syncAppleHealth);
router.get('/apple-health/summary', requireSubscription('basic'), getAppleHealthSummary);

export default router;

