import { Router } from 'express';
import { register, login, refresh, logout } from '@controllers/authController';
import { validate } from '@middleware/validation';
import { authenticate } from '@middleware/authMiddleware';
import { loginSchema, refreshSchema, registerSchema } from '@schemas/authSchemas';

const router = Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/refresh', validate(refreshSchema), refresh);
router.post('/logout', authenticate, logout);

export default router;

