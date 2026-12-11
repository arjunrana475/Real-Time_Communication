import express from "express";

import {
    getMe, updateProfilePicture,
    checkUsername, completeProfile,updateProfile
} from "../controllers/user.controller.js";

import { upload } from "../middlewares/upload.middleware.js";

import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/me", authenticate, getMe);
router.post("/complete-profile", authenticate, completeProfile);
router.patch("/profile", authenticate, updateProfile);
router.patch(
    "/profile-picture",
    authenticate,
    upload.single("image"),
    updateProfilePicture
);

router.get(
    "/username-available",
    authenticate,
    checkUsername
);

export default router;