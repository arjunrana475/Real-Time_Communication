import { getUserProfile } from "../services/user.service.js";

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