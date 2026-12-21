import { useEffect } from "react";
import {
    getConversations,
    createPrivateConversation
} from "../api/conversation.api";
import { useConversationStore } from "../stores/conversation.store";
import toast from "react-hot-toast";

export const fetchConversations = async () => {
    const {
        setConversations,
        setLoading,
        setHasMore,
        setError
    } = useConversationStore.getState();

    setLoading(true);
    setError(null);

    try {
        const response = await getConversations();

        setConversations(response.conversations);
        setHasMore(response.hasMore);
    } catch (error) {
        setError(
            error.response?.data?.message ||
            "Failed to fetch conversations"
        );

        throw error;
    } finally {
        setLoading(false);
    }
};

export const useConversations = () => {
    const {
        conversations,
        isLoading,
        activeConversationId,
        setLoading,
        setActiveConversationId
    } = useConversationStore();

    useEffect(() => {
        fetchConversations().catch(() => {
            // Error is already stored in Zustand.
        });
    }, []);

    const handleStartChat = async (receiverId) => {
        setLoading(true);

        try {
            const response = await createPrivateConversation(receiverId);

            await fetchConversations();

            setActiveConversationId(response.conversation._id);

            return true;
        } catch (error) {
            toast.error("Failed to start conversation");
            return false;
        } finally {
            setLoading(false);
        }
    };

    return {
        conversations,
        isLoading,
        activeConversationId,
        setActiveConversationId,
        handleStartChat,
        fetchConversations
    };
};