import mongoose from "mongoose";
import Message from "../models/message.model.js";
import Conversation from "../models/conversation.model.js";

import { validateImage } from "../utils/image.js";
import { validateAudio } from "../utils/audioValidator.js";
import { uploadImage, deleteImage, getAuthenticatedMediaUrl, uploadAudio, deleteMedia } from "../services/cloudinary.service.js";

const createError = (message, statusCode) => {
    return Object.assign(new Error(message), { statusCode });
};


// Reusable permission check for sending messages
const validateMessagePermission = async (senderId, conversationId, session = null) => {
    if (!mongoose.isObjectIdOrHexString(conversationId)) {
        throw createError("Invalid conversation ID", 400);
    }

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

    const isAdmin = conversation.admins.some( id => id.toString() === senderId.toString() );

    if ( conversation.type === "group" && conversation.onlyAdminsCanSendMessages && !isAdmin) {
        throw createError("Only admins can send messages", 403);
    }

    
    return conversation;
};



export const sendTextMessage = async ( senderId, conversationId, content) => {
    if (  typeof content !== "string" || !content.trim() || content.trim().length > 5000 ) {
        throw createError("Invalid message content", 400);
    }

    const session = await mongoose.startSession();

    try {
        return await session.withTransaction(async () => {

            const conversation = await validateMessagePermission(
                senderId,
                conversationId,
                session
            );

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



export const getMessages = async ( userId, conversationId, cursor = null,  limit = 30) => {
    if (!mongoose.isObjectIdOrHexString(conversationId)) {
        throw createError("Invalid conversation ID", 400);
    }

    limit = Number(limit);

    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
        throw createError("Invalid limit", 400);
    }

    const conversation = await Conversation.findById(conversationId).select("participants");

    if (!conversation) {
        throw createError("Conversation not found", 404);
    }

    const isParticipant = conversation.participants.some( id => id.toString() === userId.toString() );

    if (!isParticipant) {
        throw createError("Access denied", 403);
    }

    // Cursor-based pagination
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

        filter.$or = [
            { createdAt: { $lt: cursorMessage.createdAt } },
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

    if (hasMore) messages.pop();

    const nextCursor = hasMore
        ? messages[messages.length - 1]._id
        : null;

    return {
        messages: messages.reverse(),
        hasMore,
        nextCursor
    };
};



export const sendImageMessage = async (senderId, conversationId, buffer, content = "", viewOnce = false) => {
    if (!Buffer.isBuffer(buffer) || !buffer.length) {
        throw createError("Image is required", 400);
    }
    if (typeof content !== "string" || content.trim().length > 5000) {
        throw createError("Invalid caption", 400);
    }
    if (typeof viewOnce !== "boolean" ) {
        throw createError("Invalid viewOnce type", 400);
    }
    await validateMessagePermission(senderId, conversationId);
    const fileType = await validateImage(buffer);

    const result = await uploadImage(buffer, {
        folder: "whatsapp-clone/messages",
        type: "authenticated"
    });

    const messageId = new mongoose.Types.ObjectId();

    try {
        const session = await mongoose.startSession();

        try {
            return await session.withTransaction(async () => {

                const conversation = await validateMessagePermission( //Rechecking permissions: The sender might have been removed from the group during the Cloudinary upload.
                    senderId,
                    conversationId,
                    session
                );

                const message = new Message({
                    _id: messageId,
                    conversationId,
                    senderId,
                    type: "image",
                    content: content.trim(),
                    media: {
                        publicId: result.public_id,
                        mimeType: fileType.mime,
                        size: buffer.length
                    },
                    viewOnce,
                });

                await message.save({ session });

                conversation.latestMessage = message._id;
                conversation.latestMessageAt = message.createdAt;

                await conversation.save({ session });

                const response = message.toObject();
                delete response.media.publicId;

                return response;
            });
        } finally {
            await session.endSession().catch(console.error);
        }
    } catch (error) { //Compensating transaction: If the database transaction definitely fails, delete the uploaded image.
        if (!error.hasErrorLabel?.("UnknownTransactionCommitResult")) { 
            await deleteImage(result.public_id, "authenticated")
                .catch(console.error);
        } else {
            console.error("Uncertain commit outcome:", messageId);
        }
        throw error;
    }
}



export const getMessageMedia = async (userId, messageId, consumeViewOnce = false) => {
    if (!mongoose.isObjectIdOrHexString(messageId)) {
        throw createError("Invalid message ID", 400);
    }
    const message = await Message.findById(messageId);

    if (!message || message.isDeleted) {
        throw createError("Message not found", 404);
    }
    if (!["image", "audio"].includes(message.type) || !message.media?.publicId) {
        throw createError("Message does not contain media", 400);
    }

    const conversation = await Conversation.findById(message.conversationId);

    if (!conversation) {
        throw createError("Conversation not found", 404);
    }
    const isParticipant = conversation.participants.some(
        id => id.toString() === userId.toString()
    );
    if (!isParticipant) {
        throw createError("Access denied", 403);
    }
    
    if (consumeViewOnce && !message.viewOnce) { // rejecting normal media when consumeViewOnce is true.
        throw createError("Not a view-once image", 400);
    }

    if (message.viewOnce) {
        if (!consumeViewOnce) {
            throw createError("Use view-once endpoint", 403);
        }
        if (message.senderId.toString() === userId.toString()) {
            throw createError("Sender cannot open view-once image", 403);
        }
        // findOneAndUpdate(filter, update, options)
        const updatedMessage = await Message.findOneAndUpdate(
            { // Checks whether the user hasn't viewed the image.
                _id: messageId,
                viewOnce: true,
                isDeleted: false,
                viewedBy: { $ne: userId }
            },
            {
                $addToSet: { viewedBy: userId } //Adds the user to viewedBy.
            },
            {
                new: true //Returns the updated document.
            }
            // Question: If the same user sends two simultaneous requests, what will updatedMessage contain for the second request ?
            // Solution: The second query will execute, but its filter will no longer match, so updatedMessage will be null.
        );
        if (!updatedMessage) {
            throw createError("Image already viewed or unavailable", 403);
        }
    }

    const resourceType = message.type === "audio" ? "video" : "image";

    const url = getAuthenticatedMediaUrl(
        message.media.publicId,
        resourceType
    );

    const response = await fetch(url, {  
        signal: AbortSignal.timeout(30000) //AbortSignal.timeout(30000) — aborts the fetch after 30 seconds. I've chosen this timeout for now.
    });//If the transfer is still incomplete after 30 seconds, it gets aborted.

    if (!response.ok || !response.body) {
        throw createError("Failed to retrieve media", 502);
    }

    return {
        stream: response.body, //response.body : a readable stream of incoming media bytes, rather than the entire downloaded file.
        mimeType: message.media.mimeType
    };
};



export const sendAudioMessage = async (senderId, conversationId, buffer) => {
    if (!Buffer.isBuffer(buffer) || !buffer.length) {
        throw createError("Audio is required", 400);
    }
    await validateMessagePermission(senderId, conversationId);
    const { mimeType, duration } = await validateAudio(buffer);

    const result = await uploadAudio(buffer);

    const messageId = new mongoose.Types.ObjectId();

    try {
        const session = await mongoose.startSession();

        try {
            return await session.withTransaction(async () => {

                const conversation = await validateMessagePermission( //Rechecking permissions: The sender might have been removed from the group during the Cloudinary upload.
                    senderId,
                    conversationId,
                    session
                );

                const message = new Message({
                    _id: messageId,
                    conversationId,
                    senderId,
                    type: "audio",
                    media: {
                        publicId: result.public_id,
                        mimeType,
                        size: buffer.length,
                        duration
                    }
                });

                await message.save({ session });

                conversation.latestMessage = message._id;
                conversation.latestMessageAt = message.createdAt;

                await conversation.save({ session });

                const response = message.toObject();
                delete response.media.publicId;

                return response;
            });
        } finally {
            await session.endSession().catch(console.error);
        }
    } catch (error) {
        if (!error.hasErrorLabel?.("UnknownTransactionCommitResult")) {
            await deleteMedia(result.public_id, "authenticated", "video")
                .catch(console.error);
        } else {
            console.error("Uncertain commit outcome:", messageId);
        }
        throw error;
    }
};