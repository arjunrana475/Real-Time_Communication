import { useEffect } from "react";
import { getMessages } from "../api/message.api";
import { useMessageStore } from "../stores/message.store";
import toast from "react-hot-toast";

export const useMessages = (conversationId) => {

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