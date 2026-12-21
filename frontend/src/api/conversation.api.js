import api from "./axios";

export const getConversations = async (page = 1, limit = 20) => {
    const response = await api.get("/conversation", {
        params: { page, limit }
    });
    return response.data;
};

export const createPrivateConversation = async (receiverId) => {
    const response = await api.post("/conversation/private", {
        receiverId
    });
    return response.data;
};

export const createGroupConversation = async (name, participants) => {
    const response = await api.post("/conversation/group", {
        name,
        participants
    });
    return response.data;
};

export const renameGroup = async (conversationId, name) => {
    const response = await api.patch(
        `/conversation/group/${conversationId}`,
        { name }
    );

    return response.data;
};
export const addGroupMembers = async (conversationId, participants) => {
    const response = await api.post(
        `/conversation/group/${conversationId}/members`,
        { participants }
    );

    return response.data;
};

export const removeGroupMember = async (conversationId, participantId) => {
    const response = await api.delete(
        `/conversation/group/${conversationId}/members/${participantId}`
    );

    return response.data;
};

export const promoteAdmin = async (conversationId, participantId) => {
    const response = await api.patch(
        `/conversation/group/${conversationId}/admins/${participantId}`
    );

    return response.data;
};

export const demoteAdmin = async (conversationId, participantId) => {
    const response = await api.delete(
        `/conversation/group/${conversationId}/admins/${participantId}`
    );

    return response.data;
};

export const updateGroupPermissions = async (
    conversationId,
    onlyAdminsCanSendMessages
) => {
    const response = await api.patch(
        `/conversation/group/${conversationId}/permissions`,
        { onlyAdminsCanSendMessages }
    );

    return response.data;
};

export const leaveGroup = async (conversationId) => {
    const response = await api.delete(
        `/conversation/group/${conversationId}/leave`
    );

    return response.data;
};