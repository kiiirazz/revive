import { Router } from 'express';
import { authenticate } from '@middleware/authMiddleware';
import { validate } from '@middleware/validation';
import { verifyReceiptSchema } from '@schemas/subscriptionSchemas';
import { getStatus, verifyReceipt } from '@controllers/subscriptionController';

const router = Router();

router.use(authenticate);

router.post('/verify-receipt', validate(verifyReceiptSchema), verifyReceipt);
router.get('/status', getStatus);

export default router;

