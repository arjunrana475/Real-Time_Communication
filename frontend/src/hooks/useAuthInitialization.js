import { useEffect } from "react";
import { refreshAccessToken } from "../api/axios";
import { getMe } from "../api/user.api";
import { useAuthStore } from "../stores/auth.store";

let initializationPromise = null;

const initializeAuth = () => {
    if (!initializationPromise) {
        initializationPromise = (async () => {
            const { setAuth, clearAuth, setInitializing } =
                useAuthStore.getState();

            try {
                await refreshAccessToken();

                const response = await getMe();

                const accessToken =
                    useAuthStore.getState().accessToken;

                setAuth(response.user, accessToken);

            } catch (error) {
                if (error.response?.status === 401) {
                    clearAuth();
                } else {
                    console.error("Session restoration failed:", error);
                    throw error;
                }
            } finally {
                setInitializing(false);
            }

        })().finally(() => {
            initializationPromise = null;
        });
    }

    return initializationPromise;
};

export const useAuthInitialization = () => {
    useEffect(() => {
        initializeAuth().catch(() => {
            // Error already logged inside initializeAuth
        });
    }, []);
};