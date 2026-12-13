import api from "./axios";

export const getMe = async () => {
    const response = await api.get("/user/me");
    return response.data;
};

export const checkUsername = async (username) => {
    const response = await api.get("/user/username-available", {
        params: { username }
    });
    return response.data;
};

export const completeProfile = async (data) => {
    const response = await api.post("/user/complete-profile", data);
    return response.data;
};

export const updateProfile = async (data) => {
    const response = await api.patch("/user/profile", data);
    return response.data;
};

export const updateProfilePicture = async (file) => {
    const formData = new FormData();

    formData.append("image", file);

    const response = await api.patch("/user/profile-picture", formData);
    return response.data;
};

export const searchUsers = async (query, page = 1, limit = 10) => {
    const response = await api.get("/user/search", {
        params: {
            q: query,
            page,
            limit
        }
    });

    return response.data;
};