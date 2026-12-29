import { create } from "zustand";
import { useConversationStore } from "./conversation.store";
import { useMessageStore } from "./message.store";

export const useAuthStore = create((set) => ({
  // State
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isInitializing: true,
  sessionVersion: 0,

  // Actions
  setAuth: (user, accessToken) =>
    set({
      //Successful OTP verification or session restoration
      user,
      accessToken,
      isAuthenticated: true,
    }),

  setAccessToken: (accessToken) =>
    set({
      //Automatic token refresh
      accessToken,
    }),

  setUser: (user) =>
    set({
      // Profile update or onboarding
      user,
    }),

  setInitializing: (isInitializing) =>
    set({
      //Session initialization
      isInitializing,
    }),

  clearAuth: () => {
    useConversationStore.getState().clearConversations();
    useMessageStore.getState().clearMessages();

  set((state) => ({
    user: null,
    accessToken: null,
    isAuthenticated: false,
    isInitializing: false,
    sessionVersion: state.sessionVersion + 1,
  }));
  },
}));