import mongoose from "mongoose";
import User from "../models/user.model.js";
import Conversation from "../models/conversation.model.js";

export const createPrivateConversation = async (userId, receiverId) => {
    if (!mongoose.isValidObjectId(receiverId)) {
        const error = new Error("Invalid receiver ObjectId");
        error.statusCode = 400;
        throw error;
    }
    if (userId.toString().toLowerCase() === receiverId.toString().toLowerCase()) {
        const error = new Error("Cant Talk with yourself");
        error.statusCode = 400;
        throw error;
    }
    const receiver = await User.findById(receiverId);
    if (!receiver) {
        const error = new Error("Receiver doesn't exist");
        error.statusCode = 404;
        throw error;
    }
    const privateKey = [userId, receiverId] // Create array	"[""b123"", ""a456""]"
        .map(id => id.toString().toLowerCase()) //["b123", "a456"]
        .sort()//["a456", "b123"]
        .join(":"); //"a456:b123"
    
    const existingConversation = await Conversation.findOne({
        type: "private",
        privateKey: privateKey
    });
    if (existingConversation) {
        return existingConversation;
    }
    try {
        const conversation = await Conversation.create({
            participants: [receiverId, userId],
            privateKey,
            type: "private",
            createdBy: userId
        });
        return conversation;
    } catch (error) {
        if (error.code === 11000) {
            const existingConversation = await Conversation.findOne({
                type: "private",
                privateKey
            });
            if(existingConversation)  return existingConversation;
        }
        throw error;
    }
};

export const getUserConversations = async (userId) => {
    const conversations = await Conversation.find({
        participants: userId
    })
        .sort({ latestMessageAt: -1 })
        .select("type participants name Image latestMessage latestMessageAt createdAt")
        .populate("participants", "name username image");

    return conversations;
};