import { Router } from 'express';
import multer from 'multer';
import { authenticate } from '@middleware/authMiddleware';
import { validate } from '@middleware/validation';
import { uploadLabReportSchema } from '@schemas/labReportSchemas';
import { getLabReport, listLabReports, uploadLabReport } from '@controllers/labReportController';
import { requireSubscription } from '@middleware/subscriptionGuard';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

router.use(authenticate);

router.post(
  '/upload',
  requireSubscription('pro'),
  upload.single('file'),
  validate(uploadLabReportSchema),
  uploadLabReport,
);
router.get('/', listLabReports);
router.get('/:id', getLabReport);

export default router;

