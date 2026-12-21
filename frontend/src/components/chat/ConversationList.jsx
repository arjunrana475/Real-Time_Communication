import ConversationItem from "./ConversationItem";
import { useAuthStore } from "../../stores/auth.store";
import { useConversationStore } from "../../stores/conversation.store";
import { fetchConversations } from "../../hooks/useConversations";
import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";

function ConversationList({conversations,isLoading,activeConversationId, onSelect}) {
    const user = useAuthStore(state => state.user);
    const currentUserId = user?._id || user?.id;

    const error = useConversationStore(state => state.error);

    const handleRetry = async () => {
        try {
            await fetchConversations();
        } catch {
            // Error is already handled by fetchConversations.
        }
    };

    if (isLoading) {
        return (
            <p className="text-gray-400 text-sm text-center mt-10">
                Loading conversations...
            </p>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center gap-3 px-5 py-10 text-center">
                <FiAlertCircle className="text-3xl text-red-400" />

                <p className="text-sm text-gray-400">
                    {error}
                </p>

                <button
                    onClick={handleRetry}
                    className="flex items-center gap-2 bg-[#00a884] hover:bg-[#008f72] px-4 py-2 rounded-lg text-sm"
                >
                    <FiRefreshCw />
                    Retry
                </button>
            </div>
        );
    }

    if (conversations.length === 0) {
        return (
            <p className="text-gray-500 text-sm text-center mt-10">
                No conversations yet
            </p>
        );
    }

    return (
        <div>
            {conversations.map(conversation => (
                <ConversationItem
                    key={conversation._id}
                    conversation={conversation}
                    currentUserId={currentUserId}
                    isActive={activeConversationId === conversation._id}
                    onSelect={onSelect}
                />
            ))}
        </div>
    );
}

export default ConversationList;