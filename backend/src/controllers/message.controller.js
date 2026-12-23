import { sendTextMessage } from "../services/message.service.js";

export const sendTextMessageController = async (req, res) => {
    try {
        const senderId = req.user.id;
        const { conversationId, content } = req.body;

        const message = await sendTextMessage(
            senderId,
            conversationId,
            content
        );

        return res.status(201).json({
            success: true,
            message: "Message sent successfully",
            data: message
        });

    } catch (error) {
        const statusCode = error.statusCode || 500;

        return res.status(statusCode).json({
            success: false,
            message: statusCode === 500
                ? "Internal server error"
                : error.message
        });
    }
};