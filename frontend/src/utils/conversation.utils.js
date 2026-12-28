export const getConversationDetails = (conversation, currentUserId) => {
  if (conversation.type === "group") {
    return {
      name: conversation.name,
      image: conversation.image,
    };
  }

  const otherUser = conversation.participants.find(
    (participant) => participant && participant._id !== currentUserId,
  );

  return {
    name: otherUser?.name || "Unknown User",
    image: otherUser?.image || "",
  };
};

export const getMessagePreview = (message) => {
  if (!message) return "No messages yet";

  if (message.isDeleted) return "This message was deleted";

  if (message.viewOnce) return "View once photo";

  switch (message.type) {
    case "text":
      return message.content;
    case "image":
      return "📷 Photo";
    case "audio":
      return "🎵 Audio";
    default:
      return "Message";
  }
};
export const formatMessageTime = (timestamp) => {
  if (!timestamp) return "";

  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "";

  const today = new Date();

  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const weekAgo = new Date();
  weekAgo.setDate(today.getDate() - 6);
  weekAgo.setHours(0, 0, 0, 0);

  if (date.toDateString() === today.toDateString()) {
    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }

  if (date.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }

  if (date >= weekAgo && date <= today) {
    return date.toLocaleDateString("en-IN", {
      weekday: "long",
    });
  }

  return date.toLocaleDateString("en-IN");
};