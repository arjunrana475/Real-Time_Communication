import { createPrivateConversation } from "../services/conversation.service.js";

export const createPrivateConversationController = async (req, res) => {
    try {
        const { receiverId } = req.body;
        const userId = req.user.id;

        const conversation = await createPrivateConversation(
            userId,
            receiverId
        );

        return res.status(200).json({
            success: true,
            message: "Conversation retrieved successfully",
            conversation
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Internal server error"
        });
    }
};