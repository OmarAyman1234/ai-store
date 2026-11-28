import { Router } from "express";
import { getProductsAdmin, getProductsUser, getSingleProductAdmin, getSingleProductUser } from "../controllers/productController.js";
import authMiddleware from '../middleware/authMiddleware.js';
import { validateSchema } from '../middleware/validateSchema.js';
import { getProductsQuery, getSingleProductParams } from "../validators/productSchema.js";

const router = Router();

router.get('/', authMiddleware.authUser, 
    validateSchema(getProductsQuery), getProductsUser
);

router.get('/admin', authMiddleware.authAdmin,
    validateSchema(getProductsQuery), getProductsAdmin
)

router.get('/:id', authMiddleware.authUser, 
    validateSchema(getSingleProductParams), getSingleProductUser
)

router.get('/admin/:id', authMiddleware.authAdmin, 
    validateSchema(getSingleProductParams), getSingleProductAdmin
)

export default router;