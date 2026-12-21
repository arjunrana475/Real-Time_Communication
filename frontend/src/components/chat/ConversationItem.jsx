import { FaUserCircle } from "react-icons/fa";
import { FiUsers } from "react-icons/fi";
import { getConversationDetails } from "../../utils/conversation.utils";

function ConversationItem({
    conversation,
    currentUserId,
    isActive,
    onSelect
}) {
    const { name, image } = getConversationDetails(
        conversation,
        currentUserId
    );

    return (
        <div
            onClick={() => onSelect(conversation._id)}
            className={`flex items-center gap-3 px-4 py-4 cursor-pointer hover:bg-[#202c33] transition-colors ${isActive ? "bg-[#2a3942]" : ""
                }`}
        >
            {image ? (
                <img
                    src={image}
                    alt={name}
                    className="w-12 h-12 rounded-full object-cover shrink-0"
                />
            ) : (
                <div className="w-12 h-12 rounded-full bg-[#37474f] flex items-center justify-center shrink-0">
                    {conversation.type === "group" ? (
                        <FiUsers className="text-2xl text-gray-400" />
                    ) : (
                        <FaUserCircle className="text-4xl text-gray-400" />
                    )}
                </div>
            )}

            <div className="flex-1 min-w-0 border-b border-gray-800 pb-3">
                <h3 className="font-medium truncate">{name}</h3>

                <p className="text-sm text-gray-400 truncate mt-1">
                    No messages yet
                </p>
            </div>
        </div>
    );
}

export default ConversationItem;