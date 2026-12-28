import { useState } from "react";
import { useConversationStore } from "../../stores/conversation.store";
import GroupInfoPanel from "../group/GroupInfoPanel.jsx";
import MessageList from "../message/MessageList";
import ChatHeader from "./ChatHeader";
import EmptyChat from "./EmptyChat";
import MessageInput from "../message/MessageInput";
function ChatWindow() {
  const { conversations, activeConversationId } = useConversationStore();
  const [openGroupId, setOpenGroupId] = useState(null);

  const activeConversation = conversations.find(
    (conversation) => conversation._id === activeConversationId,
  );

  if (!activeConversation) return <EmptyChat />;

  return (
    <div className="flex flex-1 min-w-0">
      <main className="min-h-0 flex-1 min-w-0 flex flex-col bg-[#0b141a]">
        <ChatHeader
          conversation={activeConversation}
          onOpenInfo={() => setOpenGroupId(activeConversation._id)}
        />
        <MessageList
          key={`list-${activeConversation._id}`}
          conversationId={activeConversation._id}
        />

        <MessageInput
          key={`input-${activeConversation._id}`}
          conversationId={activeConversation._id}
        />
      </main>

      {activeConversation.type === "group" &&
        openGroupId === activeConversation._id && (
          <GroupInfoPanel
            key={activeConversation._id}
            conversation={activeConversation}
            onClose={() => setOpenGroupId(null)}
          />
        )}
    </div>
  );
}

export default ChatWindow;
