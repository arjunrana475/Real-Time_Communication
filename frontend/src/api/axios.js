import axios from "axios";
import { useAuthStore } from "../stores/auth.store";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  timeout: 15000,
});

const refreshApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  timeout: 15000,
});

let refreshPromise = null;
let refreshSessionVersion = null;

// Single-flight refresh
export const refreshAccessToken = () => {
  const sessionVersion = useAuthStore.getState().sessionVersion;

  const isSameSession = () =>
    useAuthStore.getState().sessionVersion === sessionVersion;

  if (!refreshPromise || refreshSessionVersion !== sessionVersion) {
    refreshSessionVersion = sessionVersion;

    const promise = refreshApi
      .post("/auth/refresh")
      .then((response) => {
        if (!isSameSession()) {
          throw new axios.CanceledError("Session changed");
        }

        const { accessToken } = response.data;
        useAuthStore.getState().setAccessToken(accessToken);

        return accessToken;
      })
      .catch((error) => {
        if (isSameSession() && error.response?.status === 401) {
          useAuthStore.getState().clearAuth();
        }

        throw error;
      })
      .finally(() => {
        if (refreshPromise === promise) {
          refreshPromise = null;
          refreshSessionVersion = null;
        }
      });

    refreshPromise = promise;
  }

  return refreshPromise;
};

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const { accessToken, sessionVersion } = useAuthStore.getState();

    config._sessionVersion ??= sessionVersion;

    if (config._sessionVersion !== sessionVersion) {
      throw new axios.CanceledError("Session changed");
    }

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    } else {
      delete config.headers.Authorization;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    if (
      response.config._sessionVersion !== useAuthStore.getState().sessionVersion
    ) {
      throw new axios.CanceledError("Session changed");
    }

    return response;
  },

  async (error) => {
    const originalRequest = error.config;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    const isSameSession = () =>
      originalRequest._sessionVersion ===
      useAuthStore.getState().sessionVersion;

    if (!isSameSession()) {
      return Promise.reject(error);
    }

    let errorData = error.response?.data;

    // Parse JSON errors returned as Blobs by media endpoints
    if (errorData instanceof Blob) {
      try {
        errorData = JSON.parse(await errorData.text());
        error.response.data = errorData;
      } catch {
        return Promise.reject(error);
      }
    }

    if (!isSameSession()) {
      return Promise.reject(error);
    }

    if (
      error.response?.status === 401 &&
      errorData?.code === "ACCESS_TOKEN_EXPIRED" &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      const currentToken = useAuthStore.getState().accessToken;
      const failedToken = originalRequest.headers.Authorization;

      // Another request may have already refreshed the token
      if (currentToken && failedToken !== `Bearer ${currentToken}`) {
        return api(originalRequest);
      }

      try {
        await refreshAccessToken();

        if (!isSameSession()) {
          throw new axios.CanceledError("Session changed");
        }

        return api(originalRequest);
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default api;
