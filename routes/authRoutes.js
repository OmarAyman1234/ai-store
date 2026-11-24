import { Router } from 'express'
import authController from '../controllers/authController.js'
import authMiddleware from '../middleware/authMiddleware.js';
import { validateSchema } from '../middleware/validateSchema.js';
import { loginSchema, registerSchema } from '../validators/authSchema.js';

const router = Router();
router.post('/register', validateSchema(registerSchema), authController.register)
router.post('/login', validateSchema(loginSchema), authController.login)
router.get('/me', authMiddleware.authUser, authController.getAuthUser);

export default router;