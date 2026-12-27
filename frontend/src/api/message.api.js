import api from "./axios";

// Fetch messages with cursor-based pagination
export const getMessages = async ( conversationId, cursor = null, limit = 30) => {
    const response = await api.get(`/message/${conversationId}`, {
        params: { cursor, limit }
    });
    return response.data;
};

// Send text message
export const sendTextMessage = async (conversationId, content) => {
    const response = await api.post("/message", {
        conversationId,
        content
    });
    return response.data;
};

// Send image or view-once image
export const sendImageMessage = async (  conversationId, image, content = "", viewOnce = false) => {
    const formData = new FormData();

    formData.append("conversationId", conversationId);
    formData.append("image", image);
    formData.append("content", content);
    formData.append("viewOnce", String(viewOnce));

    const response = await api.post("/message/image", formData);

    return response.data;
};

// Send audio file or recorded voice note
export const sendAudioMessage = async (conversationId, audio) => {
    const formData = new FormData(); //sends binary files alongside text fields using multipart/form-data. The browser automatically handles the boundary.

    formData.append("conversationId", conversationId);
    formData.append("audio", audio);

    const response = await api.post("/message/audio", formData);

    return response.data;
};

// Retrieve normal image or audio
export const getMessageMedia = async (messageId) => {
    const response = await api.get(`/message/${messageId}/media`, {
        responseType: "blob"
    });
    return response.data;
};

// Open view-once image
export const openViewOnce = async (messageId) => {
    const response = await api.post(
        `/message/${messageId}/view-once`,
        null,
        { responseType: "blob" }//tells Axios to receive binary media instead of JSON.
    );

    return response.data;
};