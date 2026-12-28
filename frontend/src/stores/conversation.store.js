import { create } from "zustand";

export const useConversationStore = create((set) => ({
  // State
  conversations: [],
  activeConversationId: null,
  isLoading: false,
  page: 1,
  hasMore: true,

  // Actions
  setConversations: (conversations) => set({ conversations }),

  setActiveConversationId: (activeConversationId) =>
    set({ activeConversationId }),

  setLoading: (isLoading) => set({ isLoading }),

  setPage: (page) => set({ page }),

  setHasMore: (hasMore) => set({ hasMore }),

  clearConversations: () =>
    set({
      conversations: [],
      activeConversationId: null,
      isLoading: false,
      page: 1,
      error: null,
      hasMore: true,
    }),
  updateConversation: (conversationId, updates) =>
    set((state) => ({
      conversations: state.conversations.map((conversation) =>
        conversation._id === conversationId
          ? { ...conversation, ...updates }
          : conversation,
      ),
    })),
  removeConversation: (conversationId) =>
    set((state) => ({
      conversations: state.conversations.filter(
        (conversation) => conversation._id !== conversationId,
      ),
      activeConversationId:
        state.activeConversationId === conversationId
          ? null
          : state.activeConversationId,
    })),
  error: null,

  setError: (error) => set({ error }),

  updateLatestMessage: (conversationId, message) =>
    set((state) => ({
      conversations: state.conversations
        .map((conversation) =>
          conversation._id === conversationId
            ? {
                ...conversation,
                latestMessage: message,
                latestMessageAt: message.createdAt,
              }
            : conversation,
        )
        .sort(
          (a, b) =>
            new Date(b.latestMessageAt || 0) - new Date(a.latestMessageAt || 0),
        ),
    })),
}));