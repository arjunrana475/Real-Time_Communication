import { useState, useEffect, useRef } from "react";
import { FiUserPlus, FiMoreVertical } from "react-icons/fi";
import { FaUserCircle } from "react-icons/fa";
import { useConversationStore } from "../../stores/conversation.store";
import {
    removeGroupMember,
    promoteAdmin,
    demoteAdmin
} from "../../api/conversation.api";
import { fetchConversations } from "../../hooks/useConversations";
import toast from "react-hot-toast";
import AddMembersModal from "./AddMembersModal";
import ConfirmDialog from "./ConfirmDialog";

function GroupParticipants({ conversation, currentUserId, isAdmin }) {
    const [activeMenuId, setActiveMenuId] = useState(null);
    const [memberToRemove, setMemberToRemove] = useState(null);
    const [isRemoving, setIsRemoving] = useState(false);
    const [isUpdatingRole, setIsUpdatingRole] = useState(false);
    const [isAddMembersOpen, setIsAddMembersOpen] = useState(false);

    const updateConversation = useConversationStore(
        state => state.updateConversation
    );

    const admins = conversation.admins || [];
    const menuRef = useRef(null);

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target)
            ) {
                setActiveMenuId(null);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, []);

    const handleRemoveMember = async () => {
        if (!memberToRemove || isRemoving || !isAdmin) return;

        setIsRemoving(true);

        try {
            await removeGroupMember(
                conversation._id,
                memberToRemove._id
            );

            toast.success("Member removed successfully");
            setMemberToRemove(null);

            try {
                await fetchConversations();
            } catch (error) {
                toast.error("Member removed. Please reload to refresh.");
            }
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to remove member"
            );
        } finally {
            setIsRemoving(false);
        }
    };

    const handleUpdateRole = async (participant) => {
        if (!isAdmin || isUpdatingRole) return;

        const isParticipantAdmin = admins.includes(participant._id);

        setIsUpdatingRole(true);
        setActiveMenuId(null);

        try {
            const response = isParticipantAdmin
                ? await demoteAdmin(conversation._id, participant._id)
                : await promoteAdmin(conversation._id, participant._id);

            updateConversation(conversation._id, {
                admins: response.conversation.admins
            });

            toast.success(
                isParticipantAdmin
                    ? "Admin dismissed successfully"
                    : "Member promoted to admin"
            );
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to update role"
            );
        } finally {
            setIsUpdatingRole(false);
        }
    };

    return (
        <div className="py-4">
            <h3 className="px-5 py-2 text-sm text-[#25d366]">
                {conversation.participants.length} members
            </h3>

            {isAdmin && (
                <button
                    onClick={() => setIsAddMembersOpen(true)}
                    className="flex items-center gap-4 w-full px-5 py-4 hover:bg-[#202c33]"
                >
                    <div className="w-10 h-10 rounded-full bg-[#00a884] flex items-center justify-center">
                        <FiUserPlus />
                    </div>
                    Add members
                </button>
            )}

            {conversation.participants.filter(Boolean).map(participant => {
                const isParticipantAdmin = admins.includes(participant._id);

                return (
                    <div
                        key={participant._id}
                        className="flex items-center gap-3 px-5 py-4 hover:bg-[#202c33]"
                    >
                        {participant.image ? (
                            <img
                                src={participant.image}
                                alt={participant.name}
                                className="w-11 h-11 rounded-full object-cover"
                            />
                        ) : (
                            <FaUserCircle className="w-11 h-11 text-gray-400 shrink-0" />
                        )}

                        <div className="flex-1 min-w-0">
                            <p className="truncate">
                                {participant._id === currentUserId
                                    ? "You"
                                    : participant.name || "Unknown User"}
                            </p>

                            <p className="text-xs text-gray-400">
                                @{participant.username}
                            </p>
                        </div>

                        {isParticipantAdmin && (
                            <span className="text-xs text-[#25d366] bg-[#005c4b]/40 px-2 py-1 rounded">
                                Admin
                            </span>
                        )}

                        {isAdmin && participant._id !== currentUserId && (
                            <div
                                ref={activeMenuId === participant._id ? menuRef : null}
                                className="relative"
                            >
                                <FiMoreVertical
                                    className="cursor-pointer text-gray-400 hover:text-white"
                                    onClick={() =>
                                        setActiveMenuId(prev =>
                                            prev === participant._id
                                                ? null
                                                : participant._id
                                        )
                                    }
                                />

                                {activeMenuId === participant._id && (
                                    <div className="absolute right-0 top-6 z-20 w-44 bg-[#233138] rounded-lg shadow-xl">
                                        <button
                                            onClick={() => handleUpdateRole(participant)}
                                            disabled={isUpdatingRole || isRemoving}
                                            className="w-full text-left px-4 py-3 text-sm text-gray-200 hover:bg-[#37474f] disabled:opacity-40"
                                        >
                                            {isParticipantAdmin
                                                ? "Dismiss as admin"
                                                : "Make group admin"}
                                        </button>

                                        <button
                                            onClick={() => {
                                                setMemberToRemove(participant);
                                                setActiveMenuId(null);
                                            }}
                                            disabled={
                                                conversation.participants.length <= 2 ||
                                                isUpdatingRole ||
                                                isRemoving
                                            }
                                            className="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-[#37474f] disabled:opacity-40"
                                        >
                                            Remove member
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                );
            })}

            {isAdmin && isAddMembersOpen && (
                <AddMembersModal
                    conversation={conversation}
                    onClose={() => setIsAddMembersOpen(false)}
                    onMembersAdded={fetchConversations}
                />
            )}

            {memberToRemove && isAdmin && (
                <ConfirmDialog
                    title="Remove member?"
                    message={`Remove ${memberToRemove.name} from ${conversation.name}?`}
                    confirmText="Remove"
                    loadingText="Removing..."
                    isLoading={isRemoving}
                    onConfirm={handleRemoveMember}
                    onCancel={() => setMemberToRemove(null)}
                />
            )}
        </div>
    );
}

export default GroupParticipants;