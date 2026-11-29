import { Router } from "express";
import { getProductsAdmin, getProductsUser, getSingleProductAdmin, getSingleProductUser, searchProductsAdmin, searchProductsUser } from "../controllers/productController.js";
import authMiddleware from '../middleware/authMiddleware.js';
import { validateSchema } from '../middleware/validateSchema.js';
import { getProductsQuery, getSingleProductParams, searchProductsQuery } from "../validators/productSchema.js";

const router = Router();

router.get('/', authMiddleware.authUser, 
    validateSchema(getProductsQuery), getProductsUser
);

router.get('/search', authMiddleware.authUser,
    validateSchema(searchProductsQuery), searchProductsUser
)

router.get('/admin', authMiddleware.authAdmin,
    validateSchema(getProductsQuery), getProductsAdmin
)

router.get('/admin/search', authMiddleware.authAdmin, 
    validateSchema(searchProductsQuery), searchProductsAdmin
)

router.get('/admin/:id', authMiddleware.authAdmin, 
    validateSchema(getSingleProductParams), getSingleProductAdmin
)

router.get('/:id', authMiddleware.authUser, 
    validateSchema(getSingleProductParams), getSingleProductUser
)
export default router;