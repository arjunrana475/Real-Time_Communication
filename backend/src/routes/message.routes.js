import express from "express";
import express from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import {
    sendTextMessageController,
    getMessagesController
} from "../controllers/message.controller.js";

const router = express.Router();

router.post("/", authenticate, sendTextMessageController);
router.get("/:conversationId", authenticate, getMessagesController);

export default router;