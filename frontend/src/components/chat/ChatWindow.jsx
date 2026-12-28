import { useConversationStore } from "../../stores/conversation.store";
import EmptyChat from "./EmptyChat";
import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import { useState } from "react";
import GroupInfoPanel from "../group/GroupInfoPanel.jsx";

function ChatWindow() {
    const { conversations, activeConversationId } = useConversationStore();
    const [openGroupId, setOpenGroupId] = useState(null);

    const activeConversation = conversations.find(
        conversation => conversation._id === activeConversationId
    );

    if (!activeConversation) return <EmptyChat />;

    return (
      <div className="flex flex-1 min-w-0">
        <main className="flex-1 min-w-0 flex flex-col bg-[#0b141a]">
          <ChatHeader
            conversation={activeConversation}
            onOpenInfo={() => setOpenGroupId(activeConversation._id)}
          />
          <MessageList
            key={activeConversation._id}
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