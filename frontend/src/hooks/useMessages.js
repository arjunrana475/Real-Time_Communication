import { useEffect } from "react";
import { getMessages } from "../api/message.api";
import { useMessageStore } from "../stores/message.store";
import toast from "react-hot-toast";

export const useMessages = (conversationId) => {
    const { setMessages, setLoading, setHasMore, setCursor } = useMessageStore.getState();

    const fetchMessages = async () => {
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
};
useEffect(() => {
    fetchMessages();
}, [conversationId]);

    const messages = useMessageStore(
        state => state.messagesByConversation[conversationId]
    );

    const isLoading = useMessageStore(
        state => state.loadingByConversation[conversationId]
    );

    const hasMore = useMessageStore(
        state => state.hasMoreByConversation[conversationId]
    );

    const cursor = useMessageStore(
        state => state.cursorByConversation[conversationId]
    );

};