import { useEffect, useCallback } from "react";
import { getMessages } from "../api/message.api";
import { useMessageStore } from "../stores/message.store";
import toast from "react-hot-toast";

export const useMessages = (conversationId) => {
    const { setMessages, setLoading, setHasMore, setCursor, prependMessages } =
        useMessageStore.getState();

    const fetchMessages = useCallback(async () => {
        if (!conversationId) return;

        const state = useMessageStore.getState(); //directly accesses the current Zustand store without subscribing to changes.

        if (state.loadingByConversation[conversationId]) return;
        if (state.messagesByConversation[conversationId]) return;

        setLoading(conversationId, true);

        try {
            const response = await getMessages(conversationId);

            setMessages(conversationId, response.messages);
            setHasMore(conversationId, response.hasMore);
            setCursor(conversationId, response.nextCursor);
        } catch (error) {
            toast.error("Failed to fetch messages");
        } finally {
            setLoading(conversationId, false);
        }
    }, [conversationId, setMessages, setLoading, setHasMore, setCursor]);
    
    const loadOlderMessages = useCallback(async () => {
        if (!conversationId) return;

        const state = useMessageStore.getState(); //directly accesses the current Zustand store without subscribing to changes.

        if (state.loadingByConversation[conversationId]) return;
        if (!state.hasMoreByConversation[conversationId]) return; //no older messages remain

        const cursor = state.cursorByConversation[conversationId];
        if (!cursor) return;

        setLoading(conversationId, true);

        try {
            const response = await getMessages(conversationId, cursor);
      
            prependMessages(conversationId, response.messages);
            setHasMore(conversationId, response.hasMore);
            setCursor(conversationId, response.nextCursor);
        } catch (error) {
            toast.error("Failed to fetch messages");
        } finally {
            setLoading(conversationId, false);
        }
    }, [conversationId, prependMessages, setLoading, setHasMore, setCursor]);

    useEffect(() => {
        fetchMessages();
    }, [fetchMessages]);

    const messages = useMessageStore(
        (state) => state.messagesByConversation[conversationId],
    );

    const isLoading = useMessageStore(
        (state) => state.loadingByConversation[conversationId],
    );

    const hasMore = useMessageStore(
        (state) => state.hasMoreByConversation[conversationId],
    );

    const cursor = useMessageStore(
        (state) => state.cursorByConversation[conversationId],
    );
    return {
      messages: messages || [],
      isLoading: isLoading ?? false, //?? — Nullish coalescing operator
      hasMore: hasMore ?? false,
      cursor: cursor ?? null,
      fetchMessages,
      loadOlderMessages,
    };
};
