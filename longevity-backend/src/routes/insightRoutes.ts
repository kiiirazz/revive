import { Router } from 'express';
import { authenticate } from '@middleware/authMiddleware';
import { requireSubscription } from '@middleware/subscriptionGuard';
import {
  dismissInsight,
  generateInsights,
  listInsights,
  listRecommendations,
} from '@controllers/insightController';

const router = Router();
router.use(authenticate);

router.get('/', requireSubscription('basic'), listInsights);
router.get('/recommendations', requireSubscription('basic'), listRecommendations);
router.post('/generate', requireSubscription('pro'), generateInsights);
router.post('/:id/dismiss', dismissInsight);

export default router;

