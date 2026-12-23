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

export const getMessages = async ( userId, conversationId, cursor = null, limit = 30) => {
    const createError = (message, statusCode) => {
        return Object.assign(new Error(message), { statusCode });
    };

    if (!mongoose.isObjectIdOrHexString(conversationId)) {
        throw createError("Invalid conversation ID", 400);
    }

    limit = Number(limit);

    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
        throw createError("Invalid limit", 400);
    }

    const conversation = await Conversation.findById(conversationId)
        .select("participants");

    if (!conversation) {
        throw createError("Conversation not found", 404);
    }

    const isParticipant = conversation.participants.some(
        id => id.toString() === userId.toString()
    );

    if (!isParticipant) {
        throw createError("Access denied", 403);
    }

    // Pagination logic 
    const filter = { conversationId };

    if (cursor !== null) {
        if (!mongoose.isObjectIdOrHexString(cursor)) {
            throw createError("Invalid cursor", 400);
        }

        const cursorMessage = await Message.findOne({
            _id: cursor,
            conversationId
        }).select("createdAt");

        if (!cursorMessage) {
            throw createError("Cursor message not found", 404);
        }

        filter.$or = [ // $or represents logical OR
            { createdAt: { $lt: cursorMessage.createdAt } },  //$lt means less than.
            {
                createdAt: cursorMessage.createdAt,
                _id: { $lt: cursorMessage._id }
            }
        ];
    }

    const messages = await Message.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .limit(limit + 1)
        .populate("senderId", "name username image")
        .select("-media.publicId -__v")
        .lean();

    const hasMore = messages.length > limit;

    if (hasMore) {
        messages.pop();
    }

    const nextCursor = hasMore
        ? messages[messages.length - 1]._id
        : null;

    return {
        messages: messages.reverse(),
        hasMore,
        nextCursor
    };
};