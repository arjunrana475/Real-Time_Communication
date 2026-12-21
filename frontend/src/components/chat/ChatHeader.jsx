import { FaUserCircle } from "react-icons/fa";
import { FiUsers, FiSearch, FiMoreVertical } from "react-icons/fi";
import { getConversationDetails } from "../../utils/conversation.utils";
import { useAuthStore } from "../../stores/auth.store";

function ChatHeader({ conversation, onOpenInfo }) {
    const user = useAuthStore(state => state.user);
    const currentUserId = user?._id || user?.id;

    const { name, image } = getConversationDetails(
        conversation,
        currentUserId
    );

    return (
        <header className="flex items-center justify-between px-5 py-3 bg-[#202c33] border-b border-gray-700">
            <div
                onClick={conversation.type === "group" ? onOpenInfo : undefined}
                className={`flex items-center gap-3 ${conversation.type === "group" ? "cursor-pointer" : ""
                    }`}
            >
                {image ? (
                    <img
                        src={image}
                        alt={name}
                        className="w-11 h-11 rounded-full object-cover"
                    />
                ) : conversation.type === "group" ? (
                    <FiUsers className="w-10 h-10 text-gray-400" />
                ) : (
                    <FaUserCircle className="w-11 h-11 text-gray-400" />
                )}

                <div>
                    <h3 className="font-medium">{name}</h3>
                    {conversation.type === "group" && (
                        <p className="text-xs text-gray-400">
                            {conversation.participants.length} members
                        </p>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-6 text-gray-400">
                <FiSearch className="text-xl cursor-pointer hover:text-white" />
                <FiMoreVertical className="text-xl cursor-pointer hover:text-white" />
            </div>
        </header>
    );
}

export default ChatHeader;