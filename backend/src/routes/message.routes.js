import express from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import {
    sendTextMessageController, getMessageMediaController,
    getMessagesController, sendImageMessageController, openViewOnceController
} from "../controllers/message.controller.js";
import { upload } from "../middlewares/upload.middleware.js"

const router = express.Router();

router.post("/", authenticate, sendTextMessageController);
router.get("/:conversationId", authenticate, getMessagesController);
router.get("/:messageId/media", authenticate, getMessageMediaController);
router.post("/image", authenticate, upload.single("image"),sendImageMessageController);
router.post("/:messageId/view-once",authenticate,openViewOnceController);
export default router;