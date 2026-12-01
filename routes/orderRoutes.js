import { Router } from 'express'
import authMiddleware from '../middleware/authMiddleware.js';
import { validateSchema } from '../middleware/validateSchema.js';
import { createOrderSchema, getSingleOrderSchema } from '../validators/orderSchema.js';
import { createOrder, getSingleOrder, getUserOrders } from '../controllers/orderController.js';

const router = Router();
router.post('/', authMiddleware.authUser, validateSchema(createOrderSchema), createOrder)
router.get('/', authMiddleware.authUser, getUserOrders);
router.get('/:orderId', authMiddleware.authUser, validateSchema(getSingleOrderSchema), getSingleOrder);
export default router;