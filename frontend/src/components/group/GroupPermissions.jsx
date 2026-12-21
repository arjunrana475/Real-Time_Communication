import { useState } from "react";
import { updateGroupPermissions } from "../../api/conversation.api";
import { useConversationStore } from "../../stores/conversation.store";
import toast from "react-hot-toast";

function GroupPermissions({ conversation, isAdmin }) {
    const [isUpdatingPermissions, setIsUpdatingPermissions] = useState(false);

    const updateConversation = useConversationStore(
        state => state.updateConversation
    );

    const handleUpdatePermissions = async () => {
        if (!isAdmin || isUpdatingPermissions) return;

        setIsUpdatingPermissions(true);

        try {
            const response = await updateGroupPermissions(
                conversation._id,
                !conversation.onlyAdminsCanSendMessages
            );

            updateConversation(conversation._id, {
                onlyAdminsCanSendMessages:
                    response.conversation.onlyAdminsCanSendMessages
            });

            toast.success("Group permissions updated");
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to update permissions"
            );
        } finally {
            setIsUpdatingPermissions(false);
        }
    };

    if (!isAdmin) return null;

    return (
        <div className="px-5 py-5 border-b border-gray-700">
            <h3 className="text-sm text-[#25d366] mb-4">
                Group permissions
            </h3>

            <div className="flex items-center justify-between gap-3">
                <div>
                    <p>Only admins can send messages</p>
                    <p className="text-xs text-gray-400 mt-1">
                        {conversation.onlyAdminsCanSendMessages
                            ? "Only admins can send"
                            : "All members can send"}
                    </p>
                </div>

                <button
                    role="switch"
                    aria-label="Only admins can send messages"
                    aria-checked={!!conversation.onlyAdminsCanSendMessages}
                    onClick={handleUpdatePermissions}
                    disabled={isUpdatingPermissions}
                    className={`w-11 h-6 rounded-full p-1 shrink-0 transition-colors disabled:opacity-50 ${conversation.onlyAdminsCanSendMessages
                            ? "bg-[#00a884]"
                            : "bg-gray-600"
                        }`}
                >
                    <div className={`w-4 h-4 bg-white rounded-full transition-transform ${conversation.onlyAdminsCanSendMessages
                            ? "translate-x-5"
                            : "translate-x-0"
                        }`} />
                </button>
            </div>
        </div>
    );
}

export default GroupPermissions;