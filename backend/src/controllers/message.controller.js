import {
    sendTextMessage,
    sendImageMessage,
    sendAudioMessage,
    getMessages,
    getMessageMedia
} from "../services/message.service.js";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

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
                ? "Internal server error."
                : error.message
        });
    }
};

export const getMessagesController = async (req, res) => {
    try {
        const userId = req.user.id;
        const { conversationId } = req.params;
        const { cursor = null, limit = 30 } = req.query;

        const result = await getMessages(
            userId, conversationId, cursor, limit
        );

        return res.status(200).json({
            success: true,
            ...result
        });

    } catch (error) {
        const statusCode = error.statusCode || 500;

        return res.status(statusCode).json({
            success: false,
            message: statusCode === 500
                ? "Internal server error occured"
                : error.message
        });
    }
};

export const sendImageMessageController = async (req, res) => {
    try {
        const senderId = req.user.id;
        const { conversationId, content, viewOnce = "false" } = req.body;
        if (!["true", "false"].includes(viewOnce)) {
            return res.status(400).json({
                success: false,
                message: "Invalid viewOnce value"
            });
        }
        const buffer = req.file?.buffer;
        
        if (!buffer) return res.status(400).json({
            success:false,
            message: "file doesn't exist"
        })

        const result = await sendImageMessage(
            senderId, conversationId, buffer, content , viewOnce ==="true"
        );

        return res.status(201).json({
            success: true,
            message: "Image sent successfully",
            data: result
        });

    } catch (error) {
        const statusCode = error.statusCode || 500;

        return res.status(statusCode).json({
            success: false,
            message: statusCode === 500
                ? "Internal server error occured"
                : error.message
        });
    }
};


export const getMessageMediaController = async (req, res) => {
    try {
        const userId = req.user.id;
        const { messageId } = req.params;

        const { stream, mimeType } = await getMessageMedia(userId, messageId);
        //     - Readable.fromWeb(stream) --> converts the Web Stream returned by fetch() into a Node.js readable stream.
        //     - pipeline() --> connects streams, manages data flow, backpressure and error handling.

        res.setHeader("Content-Type", mimeType);
        res.setHeader("Cache-Control", "private, no-store");
        res.setHeader("X-Content-Type-Options", "nosniff");

        await pipeline(Readable.fromWeb(stream), res); //pipeline() automatically forwards the data and ends the response on success.
    }
    catch (e) {
        if (res.headersSent || res.destroyed) {
            if (!res.destroyed) res.destroy();
            return;
        }
        const statusCode = e.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: statusCode === 500 ? "Internal server error" : e.message
        });
    }   
}

export const openViewOnceController = async (req, res) => {
    try {
        const userId = req.user.id;
        const { messageId} = req.params;
        const { stream, mimeType } = await getMessageMedia(userId, messageId,true);
        res.setHeader("Content-Type", mimeType);
        res.setHeader("Cache-Control", "private, no-store");
        res.setHeader("X-Content-Type-Options", "nosniff");
        await pipeline(Readable.fromWeb(stream), res); 
    }
    catch (e) {
        if (res.headersSent || res.destroyed) {
            if (!res.destroyed) res.destroy();
            return;
        }
        const statusCode = e.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: statusCode === 500 ? "Internal server error" : e.message
        });
    }
}

export const sendAudioMessageController = async (req, res) => {
    try {
        const senderId = req.user.id;
        const { conversationId } = req.body;
        const buffer = req.file?.buffer;
        if (!buffer) {
            return res.status(400).json({
                success: false,
                message: "Audio file is required"
            });
        }
        const response = await sendAudioMessage(senderId, conversationId, buffer);
        return res.status(201).json({
            success: true,
            message: "Audio sent successfully",
            data: response
        });
    }
    catch (e) {
        const statusCode = e.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: statusCode === 500 ? "Internal server error" : e.message
        });
    }
};