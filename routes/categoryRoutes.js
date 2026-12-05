import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getCategories } from "../controllers/categoryController.js";

const router = Router();

router.get('/', authMiddleware.authUser, getCategories);

export default router;