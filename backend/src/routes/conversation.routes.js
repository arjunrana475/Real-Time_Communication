import express from "express";
import { authenticate } from "../middlewares/auth.middleware.js";

import {
    createPrivateConversationController,
    getUserConversationsController,
    createGroupConversationController,
    addGroupParticipantsController,
    removeGroupParticipantController,
    promoteGroupAdminController,
    demoteGroupAdminController,
    leaveGroupController,
    updateGroupDetailsController,
    updateGroupPermissionsController
} from "../controllers/conversation.controller.js";

    
const router = express.Router();

router.post("/private", authenticate, createPrivateConversationController);
router.get("/", authenticate, getUserConversationsController);
router.post("/group", authenticate, createGroupConversationController);
router.post("/group/:conversationId/members", authenticate, addGroupParticipantsController);
router.delete("/group/:conversationId/members/:participantId",authenticate,removeGroupParticipantController);
router.patch("/group/:conversationId/admins/:participantId",authenticate,promoteGroupAdminController);
router.delete("/group/:conversationId/admins/:participantId",authenticate, demoteGroupAdminController);
router.delete("/group/:conversationId/leave", authenticate, leaveGroupController);
router.patch("/group/:conversationId", authenticate, updateGroupDetailsController);
router.patch("/group/:conversationId/permissions",authenticate, updateGroupPermissionsController);

export default router;