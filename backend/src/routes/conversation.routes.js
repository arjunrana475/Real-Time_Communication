import express from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { createPrivateConversationController } from "../controllers/conversation.controller.js";

const router = express.Router();

router.post("/private", authenticate, createPrivateConversationController);

export default router;