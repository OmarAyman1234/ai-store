import { Router } from "express";
import { getProductsAdmin, getProductsUser } from "../controllers/productController.js";
import authMiddleware from '../middleware/authMiddleware.js';
import { validateSchema } from '../middleware/validateSchema.js';
import { querySchema } from "../validators/productSchema.js";

const router = Router();

router.get('/', 
    authMiddleware.authUser, 
    validateSchema(querySchema), 
    getProductsUser
);

router.get('/admin',
    authMiddleware.authAdmin,
    validateSchema(querySchema),
    getProductsAdmin
)

export default router;