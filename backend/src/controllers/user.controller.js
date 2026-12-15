import {
    getUserProfile,
    checkUsernameAvailability,
    searchUsers,
    completeUserProfile,
    updateUserProfilePicture,
    updateUserProfile
} from "../services/user.service.js";

export const getMe = async (req, res) => {

    try {

        const userId = req.user.id;

        const user = await getUserProfile(userId);

        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {

        if (error.statusCode === 404) {

            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        console.error("Get profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const checkUsername = async (req, res) => {

    try {
        const { username } = req.query;
        if (typeof username !== "string") {
            return res.status(400).json({
                success: false,
                message: "Username is required"
            });
        }

        const normalizedUsername = username.trim().toLowerCase();

        if (!/^[a-z0-9_]{3,30}$/.test(normalizedUsername)) {
            return res.status(400).json({
                success: false,
                message: "Invalid username format"
            });
        }

        const available = await checkUsernameAvailability(
            normalizedUsername
        );

        return res.status(200).json({
            success: true,
            username: normalizedUsername,
            available
        });

    } catch (error) {

        console.error("Username availability error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const completeProfile = async (req, res) => {
    try {
        const { name, username, bio = "" } = req.body || {};

        if (
            typeof name !== "string" ||
            typeof username !== "string" ||
            typeof bio !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid profile data"
            });
        }

        const normalizedName = name.trim();
        const normalizedUsername = username.trim().toLowerCase();
        const normalizedBio = bio.trim();

        if (!normalizedName || normalizedName.length > 50) {
            return res.status(400).json({
                success: false,
                message: "Name must contain 1-50 characters"
            });
        }

        if (!/^[a-z0-9_]{3,30}$/.test(normalizedUsername)) {
            return res.status(400).json({
                success: false,
                message: "Invalid username format"
            });
        }

        if (normalizedBio.length > 150) {
            return res.status(400).json({
                success: false,
                message: "Bio cannot exceed 150 characters"
            });
        }

        const user = await completeUserProfile(
            req.user.id,
            normalizedName,
            normalizedUsername,
            normalizedBio
        );

        return res.status(200).json({
            success: true,
            message: "Profile completed successfully",
            user
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Username already taken"
            });
        }

        if (error.statusCode === 404 || error.statusCode === 409) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: "Invalid profile data"
            });
        }

        console.error("Complete profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const { name, username, bio } = req.body || {};

        const updates = {};

        // Validate name
        if (name !== undefined) {

            if (typeof name !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid name"
                });
            }

            const normalizedName = name.trim();

            if (!normalizedName || normalizedName.length > 50) {
                return res.status(400).json({
                    success: false,
                    message: "Name must contain 1-50 characters"
                });
            }

            updates.name = normalizedName;
        }

        // Validate username
        if (username !== undefined) {

            if (typeof username !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid username"
                });
            }

            const normalizedUsername = username.trim().toLowerCase();

            if (!/^[a-z0-9_]{3,30}$/.test(normalizedUsername)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid username format"
                });
            }

            updates.username = normalizedUsername;
        }

        // Validate bio
        if (bio !== undefined) {

            if (typeof bio !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid bio"
                });
            }

            const normalizedBio = bio.trim();

            if (normalizedBio.length > 150) {
                return res.status(400).json({
                    success: false,
                    message: "Bio cannot exceed 150 characters"
                });
            }

            updates.bio = normalizedBio;
        }

        // Reject empty updates
        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields to update"
            });
        }

        // Update user profile
        const user = await updateUserProfile(
            req.user.id,
            updates
        );

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Username already taken"
            });
        }

        if (error.statusCode === 404 || error.statusCode === 409) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: "Invalid profile data"
            });
        }

        console.error("Update profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const updateProfilePicture = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Profile picture is required"
            });
        }

        const user = await updateUserProfilePicture(
            req.user.id,
            req.file.buffer
        );

        return res.status(200).json({
            success: true,
            message: "Profile picture updated successfully",
            user
        });

    } catch (error) {

        console.error("Profile picture error:", error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Failed to update profile picture"
        });
    }
};

export const searchUser = async (req, res) => {
    try {
        const { q, page = "1", limit = "10" } = req.query;
        const userId = req.user.id;

        if(typeof q !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid name"
                });
            }

        const normalizedName = q.trim();

        if(!normalizedName || normalizedName.length > 50 || normalizedName.length < 2) {
                return res.status(400).json({
                    success: false,
                    message: "Name must contain 2-50 characters"
                });
        }
        if (typeof page !== "string" || typeof limit !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid page or limit"
            });
        }
        const pageNumber = Number(page);
        const limitNumber = Number(limit);
        if (
            !Number.isInteger(pageNumber) ||
            !Number.isInteger(limitNumber) ||
            pageNumber < 1 ||
            pageNumber > 100 ||
            limitNumber < 1 ||
            limitNumber > 20
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid page or limit"
            });
        }

        const response =await searchUsers(userId, normalizedName, pageNumber, limitNumber);
        return res.status(200).json({
            success: true,
            ...response
        });

    } catch (error) {
        console.error("User search error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to search users"
        });
    }
};