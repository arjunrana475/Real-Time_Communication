import { useEffect } from "react";
import { useAuthStore } from "../stores/auth.store";
import {
  getConversations,
  createPrivateConversation,
} from "../api/conversation.api";
import { useConversationStore } from "../stores/conversation.store";
import toast from "react-hot-toast";
export const fetchConversations = async () => {
  const { setConversations, setLoading, setHasMore, setError } =
    useConversationStore.getState();

  const sessionVersion = useAuthStore.getState().sessionVersion;

  const isSameSession = () =>
    useAuthStore.getState().sessionVersion === sessionVersion;

  setLoading(true);
  setError(null);

  try {
    const response = await getConversations();

    if (!isSameSession()) return;

    setConversations(response.conversations);
    setHasMore(response.hasMore);
  } catch (error) {
    if (!isSameSession()) return;

    setError(error.response?.data?.message || "Failed to fetch conversations");

    throw error;
  } finally {
    if (isSameSession()) {
      setLoading(false);
    }
  }
};

export const useConversations = () => {
  const {
    conversations,
    isLoading,
    activeConversationId,
    setLoading,
    setActiveConversationId,
  } = useConversationStore();

  useEffect(() => {
    fetchConversations().catch(() => {
      // Error is already stored in Zustand.
    });
  }, []);

  const handleStartChat = async (receiverId) => {
    const sessionVersion = useAuthStore.getState().sessionVersion;

    const isSameSession = () =>
      useAuthStore.getState().sessionVersion === sessionVersion;

    setLoading(true);

    try {
      const response = await createPrivateConversation(receiverId);

      if (!isSameSession()) return false;

      await fetchConversations();

      if (!isSameSession()) return false;

      setActiveConversationId(response.conversation._id);

      return true;
    } catch (error) {
      if (isSameSession()) {
        toast.error("Failed to start conversation");
      }

      return false;
    } finally {
      if (isSameSession()) {
        setLoading(false);
      }
    }
  };
};
