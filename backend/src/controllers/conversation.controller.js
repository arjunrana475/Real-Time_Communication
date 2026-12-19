import {
    createPrivateConversation,
    getUserConversations,
    createGroupConversation,
    addGroupParticipants,
    removeGroupParticipant,
    promoteGroupAdmin,
    demoteGroupAdmin,
    leaveGroup,
    updateGroupDetails,
    updateGroupPermissions
} from "../services/conversation.service.js";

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

export const getUserConversationsController = async (req, res) => {
    try {
        const userId = req.user.id;
        const { page, limit } = req.query;

        const response = await getUserConversations(userId, page, limit);

        return res.status(200).json({
            success: true,
            ...response  //The spread operator extracts conversations, page, limit, and hasMore from the service response into the JSON object.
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

export const createGroupConversationController = async (req, res) => {
    try {
        const { name, participants } = req.body ?? {};
        const userId = req.user.id;

        const conversation = await createGroupConversation(
            userId,
            name,
            participants
        );

        return res.status(201).json({
            success: true,
            message: "Group created successfully",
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
export const addGroupParticipantsController = async (req, res) => {
    try {
        const userId = req.user.id;
        const { conversationId } = req.params;
        const { participants } = req.body ?? {};

        const conversation = await addGroupParticipants(
            userId,
            conversationId,
            participants
        );

        return res.status(200).json({
            success: true,
            message: "Participants added successfully",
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

export const removeGroupParticipantController = async (req, res) => {
    try {
        const userId = req.user.id;
        const { conversationId, participantId } = req.params;

        const conversation = await removeGroupParticipant(
            userId,
            conversationId,
            participantId
        );

        return res.status(200).json({
            success: true,
            message: "Participant removed successfully",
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

export const promoteGroupAdminController = async (req, res) => {
    try {
        const userId = req.user.id;
        const { conversationId, participantId } = req.params;

        const conversation = await promoteGroupAdmin(
            userId,
            conversationId,
            participantId
        );

        return res.status(200).json({
            success: true,
            message: "Participant promoted to admin",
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

export const demoteGroupAdminController = async (req, res) => {
    try {
        const userId = req.user.id;
        const { conversationId, participantId } = req.params;

        const conversation = await demoteGroupAdmin(
            userId,
            conversationId,
            participantId
        );

        return res.status(200).json({
            success: true,
            message: "Admin demoted successfully",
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

export const leaveGroupController = async (req, res) => {
    try {
        const userId = req.user.id;
        const { conversationId } = req.params;

        await leaveGroup(userId, conversationId);

        return res.status(200).json({
            success: true,
            message: "Group left successfully"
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

export const updateGroupDetailsController = async (req, res) => {
    try {
        const userId = req.user.id;
        const { conversationId } = req.params;
        const { name } = req.body ?? {};

        const conversation = await updateGroupDetails(
            userId,
            conversationId,
            name
        );

        return res.status(200).json({
            success: true,
            message: "Group details updated successfully",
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

export const updateGroupPermissionsController = async (req, res) => {
    try {
        const userId = req.user.id;
        const { conversationId } = req.params;
        const { onlyAdminsCanSendMessages } = req.body ?? {};

        const conversation = await updateGroupPermissions(
            userId,
            conversationId,
            onlyAdminsCanSendMessages
        );

        return res.status(200).json({
            success: true,
            message: "Group permissions updated successfully",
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