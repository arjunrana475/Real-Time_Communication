export const getConversationDetails = (conversation, currentUserId) => {
    if (conversation.type === "group") {
        return {
            name: conversation.name,
            image: conversation.image
        };
    }

    const otherUser = conversation.participants.find(
        participant => participant && participant._id !== currentUserId
    );

    return {
        name: otherUser?.name || "Unknown User",
        image: otherUser?.image || ""
    };
};