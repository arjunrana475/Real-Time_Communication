import express from "express";

import {
    getMe,
    checkUsername,
    completeProfile,
    updateProfile,
    updateProfilePicture,
    searchUser
} from "../controllers/user.controller.js";

import { upload } from "../middlewares/upload.middleware.js";

import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/me", authenticate, getMe);
router.post("/complete-profile", authenticate, completeProfile);
router.get("/search", authenticate, searchUser);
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