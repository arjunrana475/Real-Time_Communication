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
            if (existingConversation) return existingConversation;
        }
        throw error;
    }
};

export const getUserConversations = async (userId, page = 1, limit = 20) => {
    page = Number(page);
    limit = Number(limit);

    if (!Number.isSafeInteger(page) || page < 1 || page > 10000) {
        const error = new Error("Invalid page number");
        error.statusCode = 400;
        throw error;
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
        const error = new Error("Limit must be between 1 and 50");
        error.statusCode = 400;
        throw error;
    }

    const skip = (page - 1) * limit;

    const conversations = await Conversation.find({
        participants: userId
    })
        .sort({ latestMessageAt: -1, _id: -1 })
        .select("type participants name image latestMessage latestMessageAt createdAt admins onlyAdminsCanSendMessages")
        .populate("participants", "name username image")
        .populate({
            path: "latestMessage",
            select: "content type senderId createdAt viewOnce isDeleted"
        })
        .skip(skip)
        .limit(limit + 1);

    const hasMore = conversations.length > limit;

    if (hasMore) {
        conversations.pop();
    }

    return {
        conversations,
        page,
        limit,
        hasMore
    };
};

export const createGroupConversation = async (userId, name, participants) => {
    if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
        const error = new Error("Invalid group name");
        error.statusCode = 400;
        throw error;
    }
    if (!Array.isArray(participants)) {
        const error = new Error("Participants must be an array");
        error.statusCode = 400;
        throw error;
    }
    for (const id of participants) {
        if (!mongoose.isObjectIdOrHexString(id)) {
            const error = new Error("Invalid participant ID");
            error.statusCode = 400;
            throw error;
        }
    }
    name = name.trim();
    const uniqueParticipants = [
        ...new Set(
            [...participants, userId].map(id => id.toString().toLowerCase())
        )
    ];

    if (uniqueParticipants.length < 2) {
        const error = new Error("Group requires at least two participants");
        error.statusCode = 400;
        throw error;
    }
    if (uniqueParticipants.length > 256) {
        const error = new Error("Group cannot exceed 256 participants");
        error.statusCode = 400;
        throw error;
    }
    const users = await User.find({
        _id: { $in: uniqueParticipants }
    }).select("_id");

    if (users.length !== uniqueParticipants.length) {
        const error = new Error("One or more participants do not exist");
        error.statusCode = 404;
        throw error;
    }
    const conversation = await Conversation.create({
        name,
        type: "group",
        participants: uniqueParticipants,
        createdBy: userId,
        admins: [userId]
    });

    return conversation;
};

export const addGroupParticipants = async ( userId, conversationId, participants ) => {
    if (!mongoose.isObjectIdOrHexString(conversationId)) {
        const error = new Error("Invalid conversation ID");
        error.statusCode = 400;
        throw error;
    }
    if (!Array.isArray(participants) || participants.length === 0) {
        const error = new Error("Participants must be a non-empty array");
        error.statusCode = 400;
        throw error;
    }
    for (const id of participants) {
        if (!mongoose.isObjectIdOrHexString(id)) {
            const error = new Error("Invalid participant ID");
            error.statusCode = 400;
            throw error;
        }
    }
    const uniqueParticipants = [
        ...new Set(
            participants.map(id => id.toString().toLowerCase())
        )
    ];
    if (uniqueParticipants.length > 256) {
        const error = new Error("Too many participants");
        error.statusCode = 400;
        throw error;
    }
    const group = await Conversation.findOne({
        _id: conversationId,
        type: "group"
    });
    if (!group) {
        const error = new Error("Group not found");
        error.statusCode = 404;
        throw error;
    }

    if (!group.admins.some(id => id.toString() === userId.toString())) {
        const error = new Error("Only admins can add participants");
        error.statusCode = 403;
        throw error;
    }

    const users = await User.find({
        _id: { $in: uniqueParticipants }
    }).select("_id");

    if (users.length !== uniqueParticipants.length) {
        const error = new Error("One or more participants do not exist");
        error.statusCode = 404;
        throw error;
    }

    const participantIds = uniqueParticipants.map(
        id => new mongoose.Types.ObjectId(id)
    );

    const updatedGroup = await Conversation.findOneAndUpdate(
        {
            _id: conversationId,
            type: "group",
            admins: userId,
            $expr: { //Evaluates expressions inside query filters
                $lte: [ //Less than or equal to
                    {
                        $size: {//Calculates array length
                            $setUnion: ["$participants", participantIds] //Combines arrays without duplicates
                        }
                    },
                    256
                ]
            }
        },
        {
            $addToSet: { // Adds elements without duplicates
                participants: { $each: participantIds } //Adds multiple elements at once
            }
        },
        {
            returnDocument: "after"
        }
    );

    if (!updatedGroup) {
        const error = new Error(
            "Group limit exceeded or group permissions changed"
        );
        error.statusCode = 409;
        throw error;
    }

    return updatedGroup;
};

export const removeGroupParticipant = async ( userId,  conversationId, participantId) => {
    if (!mongoose.isObjectIdOrHexString(conversationId)) {
        const error = new Error("Invalid conversation ID");
        error.statusCode = 400;
        throw error;
    }

    if (!mongoose.isObjectIdOrHexString(participantId)) {
        const error = new Error("Invalid participant ID");
        error.statusCode = 400;
        throw error;
    }

    userId = userId.toString().toLowerCase();
    participantId = participantId.toString().toLowerCase();

    if (userId === participantId) {
        const error = new Error("Use leave group instead");
        error.statusCode = 400;
        throw error;
    }

    const group = await Conversation.findOne({
        _id: conversationId,
        type: "group"
    });

    if (!group) {
        const error = new Error("Group not found");
        error.statusCode = 404;
        throw error;
    }

    if (!group.admins.some(id => id.toString() === userId)) {
        const error = new Error("Only admins can remove participants");
        error.statusCode = 403;
        throw error;
    }

    if (!group.participants.some(id => id.toString() === participantId)) {
        const error = new Error("User is not a group participant");
        error.statusCode = 404;
        throw error;
    }

    const updatedGroup = await Conversation.findOneAndUpdate(
        {
            _id: conversationId,
            type: "group",
            admins: userId,
            participants: participantId,
            $expr: {
                $gt: [{ $size: "$participants" }, 2] //	Greater than
            }
        },
        {
            $pull: { //	Removes matching array elements
                participants: participantId,
                admins: participantId
            }
        },
        {
            returnDocument: "after"
        }
    );

    if (!updatedGroup) {
        const error = new Error(
            "Minimum group size reached or group permissions changed"
        );
        error.statusCode = 409;
        throw error;
    }

    return updatedGroup;
};

export const promoteGroupAdmin = async ( userId, conversationId, participantId) => {
    if (!mongoose.isObjectIdOrHexString(conversationId)) {
        const error = new Error("Invalid conversation ID");
        error.statusCode = 400;
        throw error;
    }

    if (!mongoose.isObjectIdOrHexString(participantId)) {
        const error = new Error("Invalid participant ID");
        error.statusCode = 400;
        throw error;
    }

    userId = userId.toString().toLowerCase();
    participantId = participantId.toString().toLowerCase();

    const group = await Conversation.findOne({
        _id: conversationId,
        type: "group"
    });
    if (!group) {
        const error = new Error("Group not found");
        error.statusCode = 404;
        throw error;
    }
    if (!group.admins.some(id => id.toString() === userId)) {
        const error = new Error("You are not a admin and only admins cna promote normal participants.");
        error.statusCode = 403;
        throw error;
    }
    if (!group.participants.some(id => id.toString() === participantId)) {
        const error = new Error("User is not a group participant");
        error.statusCode = 404;
        throw error;
    }
    const updatedGroup = await Conversation.findOneAndUpdate(
        {
            _id: conversationId,
            type: "group",
            admins: userId,
            participants: participantId
        },
        {
            $addToSet: {
                admins: participantId
            }
        },
        {
            returnDocument: "after"
        }
    );
    if (!updatedGroup) {
        const error = new Error("Minimum group size reached or group permissions changed.");
        error.statusCode = 409;
        throw error;
    }
    return updatedGroup;
};

export const demoteGroupAdmin = async ( userId, conversationId, participantId) => {
    if (!mongoose.isObjectIdOrHexString(conversationId)) {
        const error = new Error("Invalid conversation ID");
        error.statusCode = 400;
        throw error;
    }

    if (!mongoose.isObjectIdOrHexString(participantId)) {
        const error = new Error("Invalid participant ID");
        error.statusCode = 400;
        throw error;
    }

    userId = userId.toString().toLowerCase();
    participantId = participantId.toString().toLowerCase();

    const group = await Conversation.findOne({
        _id: conversationId,
        type: "group"
    });
    if (!group) {
        const error = new Error("Group not found");
        error.statusCode = 404;
        throw error;
    }
    if (!group.admins.some(id => id.toString() === userId)) {
        const error = new Error("Only admins can demote other admins");        error.statusCode = 403;
        throw error;
    }
    if (!group.admins.some(id => id.toString() === participantId)) {
        const error = new Error("Target participant is not an admin");
        error.statusCode = 400;
        throw error;
    }
    const updatedGroup = await Conversation.findOneAndUpdate(
        {
            _id: conversationId,
            type: "group",
            $and: [
                { admins: userId },
                { admins: participantId }
            ],
            $expr: {
                $gt: [{ $size: "$admins" }, 1]
            }
        },
        {
            $pull: {
                admins: participantId
            }
        },
        {
            returnDocument: "after"
        }
    );
    if (!updatedGroup) {
        const error = new Error(
            "Cannot demote the last admin or group permissions changed"
        );        error.statusCode = 409;
        throw error;
    }
    return updatedGroup;
};

export const leaveGroup = async ( userId, conversationId) => {
    if (!mongoose.isObjectIdOrHexString(conversationId)) {
        const error = new Error("Invalid conversation ID");
        error.statusCode = 400;
        throw error;
    }

    userId = userId.toString().toLowerCase();

    const group = await Conversation.findOne({
        _id: conversationId,
        type: "group"
    });
    if (!group) {
        const error = new Error("Group not found");
        error.statusCode = 404;
        throw error;
    }
    if (!group.participants.some(id => id.toString() === userId)) {
        const error = new Error("You are not a group participant");
        error.statusCode = 403;
        throw error;
    }
 
    const updatedGroup = await Conversation.findOneAndUpdate(
        {
            _id: conversationId,
            type: "group",
            participants: userId,
            $or: [
                { admins: { $ne: userId } },
                {
                    $expr: {
                        $gt: [{ $size: "$admins" }, 1]
                    }
                }
            ],
            $expr: {
                $gt: [{ $size: "$participants" }, 2]
            }
        },
        {
            $pull: {
                participants: userId,
                admins: userId
            }
        },
        {
            returnDocument: "after"
        }
    );
    if (!updatedGroup) {
        const error = new Error("Cannot leave as the last admin, minimum group size reached, or group membership changed" );
        error.statusCode = 409;
        throw error;
    }
    return updatedGroup;
};
export const updateGroupDetails = async (userId, conversationId, name) => {
    if (!mongoose.isObjectIdOrHexString(conversationId)) {
        const error = new Error("Invalid conversation ID");
        error.statusCode = 400;
        throw error;
    }

    userId = userId.toString().toLowerCase();

    if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
        const error = new Error("Invalid group name");
        error.statusCode = 400;
        throw error;
    }

    name = name.trim();

    const group = await Conversation.findOne({
        _id: conversationId,
        type: "group"
    });

    if (!group) {
        const error = new Error("Group not found");
        error.statusCode = 404;
        throw error;
    }

    if (!group.admins.some(id => id.toString() === userId)) {
        const error = new Error("Only admins can update group details");
        error.statusCode = 403;
        throw error;
    }

    const updatedGroup = await Conversation.findOneAndUpdate(
        {
            _id: conversationId,
            type: "group",
            admins: userId
        },
        {
            $set: { name }
        },
        {
            returnDocument: "after"
        }
    );

    if (!updatedGroup) {
        const error = new Error("Group permissions changed");
        error.statusCode = 409;
        throw error;
    }

    return updatedGroup;
};

export const updateGroupPermissions = async ( userId,conversationId, onlyAdminsCanSendMessages) => {
    if (!mongoose.isObjectIdOrHexString(conversationId)) {
        const error = new Error("Invalid conversation ID");
        error.statusCode = 400;
        throw error;
    }
    if (typeof onlyAdminsCanSendMessages !== "boolean") {
        const error = new Error("Permission must be a boolean");
        error.statusCode = 400;
        throw error;
    }

    userId = userId.toString().toLowerCase();

    const group = await Conversation.findOne({
        _id: conversationId,
        type: "group"
    });

    if (!group) {
        const error = new Error("Group not found");
        error.statusCode = 404;
        throw error;
    }

    if (!group.admins.some(id => id.toString() === userId)) {
        const error = new Error("Only admins can update group Messaging settings.");
        error.statusCode = 403;
        throw error;
    }
    const updatedGroup = await Conversation.findOneAndUpdate(
    {
        _id: conversationId,
        type: "group",
        admins: userId
    },
    {
        $set: {
            onlyAdminsCanSendMessages
        }
    },
    {
        returnDocument: "after"
    }
    );
    if (!updatedGroup) {
        const error = new Error("Group permissions changed");
        error.statusCode = 409;
        throw error;
    }

    return updatedGroup;
};