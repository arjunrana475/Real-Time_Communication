import axios from "axios";
import { useAuthStore } from "../stores/auth.store";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true,
    timeout: 15000
});

const refreshApi = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true,
    timeout: 15000
});

let refreshPromise = null;

// Single-flight refresh function
export const refreshAccessToken = () => {
    if (!refreshPromise) {
        refreshPromise = refreshApi.post("/auth/refresh")
            .then((response) => {
                const { accessToken } = response.data;
                useAuthStore.getState().setAccessToken(accessToken);
                return accessToken;
            })
            .catch((error) => {
                if (error.response?.status === 401) {
                    useAuthStore.getState().clearAuth();
                }
                throw error;
            })
            .finally(() => {
                refreshPromise = null;
            });
    }
    return refreshPromise;
};

// Request interceptor
api.interceptors.request.use(
    (config) => {
        const accessToken = useAuthStore.getState().accessToken;
        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor
api.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error) => {
        const originalRequest = error.config;

        if (
            error.response?.status === 401 &&
            error.response?.data?.code === "ACCESS_TOKEN_EXPIRED" &&
            originalRequest &&
            !originalRequest._retry
        ) {
            originalRequest._retry = true;

            const currentToken = useAuthStore.getState().accessToken;
            const failedToken = originalRequest.headers.Authorization;

            // Another request may have already refreshed the token
            if (
                currentToken &&
                failedToken !== `Bearer ${currentToken}`
            ) {
                return api(originalRequest);
            }

            try {
                await refreshAccessToken();
            } catch (refreshError) {
                return Promise.reject(refreshError);
            }

            return api(originalRequest);
        }

        return Promise.reject(error);
    }
);

export default api;