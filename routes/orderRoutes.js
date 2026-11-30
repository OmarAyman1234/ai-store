import { Router } from 'express'
import authMiddleware from '../middleware/authMiddleware.js';
import { validateSchema } from '../middleware/validateSchema.js';
import { createOrderSchema } from '../validators/orderSchema.js';
import { createOrder } from '../controllers/orderController.js';

const router = Router();
router.post('/', authMiddleware.authUser, validateSchema(createOrderSchema), createOrder)

export default router;