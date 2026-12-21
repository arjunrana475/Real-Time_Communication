import { useEffect } from "react";
import {
    getConversations,
    createPrivateConversation
} from "../api/conversation.api";
import { useConversationStore } from "../stores/conversation.store";
import toast from "react-hot-toast";

export const useConversations = () => {
    const {
        conversations,
        isLoading,
        activeConversationId,
        setConversations,
        setLoading,
        setHasMore,
        setActiveConversationId
    } = useConversationStore();

    const fetchConversations = async () => {
        setLoading(true);

        try {
            const response = await getConversations();

            setConversations(response.conversations);
            setHasMore(response.hasMore);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchConversations().catch(() => {
            toast.error("Failed to fetch conversations");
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