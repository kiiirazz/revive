import { Router } from 'express';
import { authenticate } from '@middleware/authMiddleware';
import { validate } from '@middleware/validation';
import { getProfile, updateProfile, getConsents, updateConsents } from '@controllers/profileController';
import { updateConsentsSchema, updateProfileSchema } from '@schemas/profileSchemas';

const router = Router();

router.use(authenticate);

router.get('/', getProfile);
router.put('/', validate(updateProfileSchema), updateProfile);
router.get('/consents', getConsents);
router.put('/consents', validate(updateConsentsSchema), updateConsents);

export default router;

