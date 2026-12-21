import { useState } from "react";
import { FiX, FiLogOut } from "react-icons/fi";
import { useAuthStore } from "../../stores/auth.store";
import { useConversationStore } from "../../stores/conversation.store";
import { leaveGroup } from "../../api/conversation.api";
import toast from "react-hot-toast";

import GroupDetails from "./GroupDetails";
import GroupPermissions from "./GroupPermissions";
import GroupParticipants from "./GroupParticipants";
import ConfirmDialog from "./ConfirmDialog";

function GroupInfoPanel({ conversation, onClose }) {
    const [isLeaveDialogOpen, setIsLeaveDialogOpen] = useState(false);
    const [isLeaving, setIsLeaving] = useState(false);

    const user = useAuthStore(state => state.user);
    const currentUserId = user?._id || user?.id;

    const admins = conversation.admins || [];
    const isAdmin = admins.includes(currentUserId);

    const removeConversation = useConversationStore(
        state => state.removeConversation
    );

    const handleLeaveGroup = async () => {
        if (isLeaving) return;

        if (conversation.participants.length <= 2) {
            return toast.error("At least two members must remain");
        }

        if (isAdmin && admins.length === 1) {
            return toast.error("Promote another member to admin first");
        }

        setIsLeaving(true);

        try {
            await leaveGroup(conversation._id);

            toast.success("Group left successfully");
            removeConversation(conversation._id);
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to leave group"
            );
        } finally {
            setIsLeaving(false);
        }
    };

    return (
        <aside className="w-[350px] shrink-0 bg-[#111b21] border-l border-gray-700 flex flex-col">

            {/* Header */}
            <div className="flex items-center gap-5 px-5 py-5 bg-[#202c33]">
                <FiX
                    onClick={onClose}
                    className="text-xl cursor-pointer text-gray-400 hover:text-white"
                />

                <h2 className="font-semibold">Group Info</h2>
            </div>

            <div className="flex-1 overflow-y-auto">

                <GroupDetails
                    conversation={conversation}
                    isAdmin={isAdmin}
                />

                <GroupPermissions
                    conversation={conversation}
                    isAdmin={isAdmin}
                />

                <GroupParticipants
                    conversation={conversation}
                    currentUserId={currentUserId}
                    isAdmin={isAdmin}
                />

                {/* Leave group */}
                <button
                    onClick={() => setIsLeaveDialogOpen(true)}
                    className="flex items-center gap-4 w-full px-5 py-5 text-red-400 border-t border-gray-700 hover:bg-[#202c33]"
                >
                    <FiLogOut />
                    Leave group
                </button>

            </div>

            {isLeaveDialogOpen && (
                <ConfirmDialog
                    title="Leave group?"
                    message={`Are you sure you want to leave ${conversation.name}?`}
                    confirmText="Leave"
                    loadingText="Leaving..."
                    isLoading={isLeaving}
                    onConfirm={handleLeaveGroup}
                    onCancel={() => setIsLeaveDialogOpen(false)}
                />
            )}
        </aside>
    );
}

export default GroupInfoPanel;