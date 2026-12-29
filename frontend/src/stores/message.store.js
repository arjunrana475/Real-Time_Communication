import { create } from "zustand";

export const useMessageStore = create((set) => ({
  messagesByConversation: {},
  loadingByConversation: {}, // 	Indicates whether messages are currently being fetched for a particular chat.
  hasMoreByConversation: {}, // 	Indicates whether more older messages are available in the database.
  cursorByConversation: {},
  initializedByConversation: {},

  //  Stores or replaces a conversation's messages.
  //  Call when --> Initially opening a chat.
  setMessages: (conversationId, messages) =>
    set((state) => {
      const existing = state.messagesByConversation[conversationId] || [];

      const merged = new Map(
        [...messages, ...existing].map((message) => [message._id, message]),
      );

      return {
        messagesByConversation: {
          ...state.messagesByConversation,
          [conversationId]: [...merged.values()].sort(
            (a, b) =>
              new Date(a.createdAt) - new Date(b.createdAt) ||
              a._id.localeCompare(b._id),
          ),
        },
      };
    }),

  setInitialized: (conversationId, initialized) =>
    set((state) => ({
      initializedByConversation: {
        ...state.initializedByConversation,
        [conversationId]: initialized,
      },
    })),

  //  Adds older messages at the beginning.
  //  Call when --> Scrolling upwards to load chat history.
  prependMessages: (conversationId, messages) =>
    set((state) => {
      const existingMessages =
        state.messagesByConversation[conversationId] || [];

      const existingIds = new Set(existingMessages.map((m) => m._id));

      const uniqueMessages = messages.filter((m) => !existingIds.has(m._id));

      return {
        messagesByConversation: {
          ...state.messagesByConversation,
          [conversationId]: [...uniqueMessages, ...existingMessages],
        },
      };
    }),

  //  Adds a new message at the end.
  //  Call when --> Sending or receiving a message.
  appendMessage: (conversationId, message) =>
    set((state) => {
      const existingMessages =
        state.messagesByConversation[conversationId] || [];

      if (existingMessages.some((m) => m._id === message._id)) {
        return state;
      }

      return {
        messagesByConversation: {
          ...state.messagesByConversation,
          [conversationId]: [...existingMessages, message],
        },
      };
    }),

  //  Updates the loading status of a particular conversation.
  //  Call when -->  Before and after fetching messages.
  setLoading: (conversationId, isLoading) =>
    set((state) => ({
      loadingByConversation: {
        ...state.loadingByConversation,
        [conversationId]: isLoading,
      },
    })),

  //  Updates whether more older messages are available.
  //  Call when -->  After fetching a batch of messages.
  setHasMore: (conversationId, hasMore) =>
    set((state) => ({
      hasMoreByConversation: {
        ...state.hasMoreByConversation,
        [conversationId]: hasMore,
      },
    })),

  //	Stores the cursor for fetching the next batch of older messages.
  //  Call when -->  After each pagination request.
  setCursor: (conversationId, cursor) =>
    set((state) => ({
      cursorByConversation: {
        ...state.cursorByConversation,
        [conversationId]: cursor,
      },
    })),

  clearMessages: () =>
    set({
      messagesByConversation: {},
      loadingByConversation: {},
      hasMoreByConversation: {},
      cursorByConversation: {},
      initializedByConversation: {},
    }),

  updateMessage: (conversationId, messageId, updates) =>
    set((state) => {
      const messages = state.messagesByConversation[conversationId] || [];
      return {
        messagesByConversation: {
          ...state.messagesByConversation,
          [conversationId]: messages.map((message) =>
            message._id === messageId ? { ...message, ...updates } : message,
          ),
        },
      };
    }),
}));