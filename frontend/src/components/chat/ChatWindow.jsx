import { useState } from "react";
import { useConversationStore } from "../../stores/conversation.store";
import GroupInfoPanel from "../group/GroupInfoPanel.jsx";
import { useAuthStore } from "../../stores/auth.store";
import MessageList from "../message/MessageList";
import ChatHeader from "./ChatHeader";
import EmptyChat from "./EmptyChat";
import MessageInput from "../message/MessageInput";
function ChatWindow() {
  const user = useAuthStore((state) => state.user);
  const currentUserId = user?._id || user?.id;
  const { conversations, activeConversationId } = useConversationStore();
  const [openGroupId, setOpenGroupId] = useState(null);

  const activeConversation = conversations.find(
    (conversation) => conversation._id === activeConversationId,
  );

  if (!activeConversation) return <EmptyChat />;
  const isRestricted =
    activeConversation.type === "group" &&
    activeConversation.onlyAdminsCanSendMessages &&
    !activeConversation.admins.includes(currentUserId);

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
          isGroup={activeConversation.type === "group"}
        />

        {isRestricted ? (
          <div className="bg-[#202c33] py-5 px-4 text-center text-sm text-[#8696a0]">
            Only admins can send messages
          </div>
        ) : (
          <MessageInput
            key={`input-${activeConversation._id}`}
            conversationId={activeConversation._id}
          />
        )}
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
