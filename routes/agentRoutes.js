import { Router } from "express";
import authMiddleware from '../middleware/authMiddleware.js';
import { validateSchema } from '../middleware/validateSchema.js';
import { searchPromptBody } from "../validators/agentSchema.js";
import { searchWithAgent } from "../services/agentService.js";

const router = Router();

router.post("/chat", authMiddleware.authUser, validateSchema(searchPromptBody), searchWithAgent)

export default router;