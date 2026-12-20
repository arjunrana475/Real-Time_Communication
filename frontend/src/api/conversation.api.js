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