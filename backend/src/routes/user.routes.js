import express from "express";

import {
    getMe,
    checkUsername, completeProfile,updateProfile
} from "../controllers/user.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js.js";

const router = express.Router();

router.get("/me", authenticate, getMe);
router.post("/complete-profile", authenticate, completeProfile);
router.patch("/profile", authenticate, updateProfile);

router.get(
    "/username-available",
    authenticate,
    checkUsername
);

export default router;