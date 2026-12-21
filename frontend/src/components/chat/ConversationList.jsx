import ConversationItem from "./ConversationItem";
import { useAuthStore } from "../../stores/auth.store";

function ConversationList({
    conversations,
    isLoading,
    activeConversationId,
    onSelect
}) {
    const user = useAuthStore(state => state.user);
    const currentUserId = user?._id || user?.id;

    if (isLoading) {
        return (
            <p className="text-gray-400 text-sm text-center mt-10">
                Loading conversations...
            </p>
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