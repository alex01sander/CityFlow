import { Router } from 'express';
import { register, login, me } from '../controllers/auth.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { RegisterSchema, LoginSchema } from '../schemas';

const router = Router();

router.post('/register', validate(RegisterSchema, 'body'), register);
router.post('/login', validate(LoginSchema, 'body'), login);
router.get('/me', authMiddleware, me);

export default router;
