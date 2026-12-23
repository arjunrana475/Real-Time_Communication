import mongoose from "mongoose";
import Message from "../models/message.model.js";
import Conversation from "../models/conversation.model.js";

export const sendTextMessage = async (senderId, conversationId, content) => {
    const createError = (message, statusCode) => {
        return Object.assign(new Error(message), { statusCode });
    };

    if (!mongoose.isObjectIdOrHexString(conversationId)) {
        throw createError("Invalid conversation ID", 400);
    }

    if ( typeof content !== "string" || !content.trim() || content.trim().length > 5000 ) {
        throw createError("Invalid message content", 400);
    }
    // A session is a logical context that allows MongoDB to associate multiple database operations with each other.
    const session = await mongoose.startSession(); //Creating a session alone does not start a transaction.

    try {
        return await session.withTransaction(async () => {

            const conversation = await Conversation.findById(conversationId).session(session);

            if (!conversation) {
                throw createError("Conversation not found", 404);
            }

            const isParticipant = conversation.participants.some(
                id => id.toString() === senderId.toString()
            );

            if (!isParticipant) {
                throw createError("Access denied", 403);
            }

            const isAdmin = conversation.admins.some(
                id => id.toString() === senderId.toString()
            );

            if ( conversation.type === "group" && conversation.onlyAdminsCanSendMessages &&  !isAdmin ) {
                throw createError("Only admins can send messages", 403);
            }

            const message = new Message({
                conversationId,
                senderId,
                content: content.trim(),
                type: "text"
            });

            await message.save({ session });

            conversation.latestMessage = message._id;
            conversation.latestMessageAt = message.createdAt;

            await conversation.save({ session });

            return message;
        });
    } finally {
        await session.endSession();
    }
};