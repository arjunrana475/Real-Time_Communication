import { useAuthStore } from "../../stores/auth.store";
import { FiX, FiUsers, FiEdit2, FiUserPlus, FiLogOut, FiMoreVertical } from "react-icons/fi";
import { FaUserCircle } from "react-icons/fa";
import { useConversationStore } from "../../stores/conversation.store";
import toast from "react-hot-toast";
import { useState, useEffect, useRef } from "react";
import AddMembersModal from "./AddMembersModal";
import { fetchConversations } from "../../hooks/useConversations";
import {
    renameGroup,
    removeGroupMember, promoteAdmin, demoteAdmin
} from "../../api/conversation.api";

function GroupInfoPanel({ conversation, onClose }) {
    const [isUpdatingRole, setIsUpdatingRole] = useState(false);
    const [activeMenuId, setActiveMenuId] = useState(null);
    const [memberToRemove, setMemberToRemove] = useState(null);
    const [isRemoving, setIsRemoving] = useState(false);
    const [isAddMembersOpen, setIsAddMembersOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [newName, setNewName] = useState("");
    const [isRenaming, setIsRenaming] = useState(false);
    const updateConversation = useConversationStore(
        state => state.updateConversation
    );
    const user = useAuthStore(state => state.user);
    const currentUserId = user?._id || user?.id;

    const admins = conversation.admins || [];
    const isAdmin = admins.includes(currentUserId);

    const menuRef = useRef(null);

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (menuRef.current &&
                !menuRef.current.contains(event.target)) {
                setActiveMenuId(null);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, []);

    const handleRenameGroup = async () => {
        const name = newName.trim();
        if (!name || name.length > 100 || isRenaming) return;
        if (name === conversation.name) {
            setIsEditing(false);
            return;
        }
        setIsRenaming(true);
        try {
            const response = await renameGroup(conversation._id, name);
            updateConversation(conversation._id, {
                name: response.conversation.name
            });
            setIsEditing(false);
            toast.success("Group renamed successfully");
        } catch (error) {
            toast.error("Failed to rename group");
        } finally {
            setIsRenaming(false);
        }
    };
    const handleRemoveMember = async () => { //stores the selected participant object for the confirmation dialog.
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

                {/* Group details */}
                <div className="flex flex-col items-center py-8 border-b border-gray-700">
                    {conversation.image ? (
                        <img
                            src={conversation.image}
                            alt={conversation.name}
                            className="w-28 h-28 rounded-full object-cover"
                        />
                    ) : (
                        <div className="w-28 h-28 rounded-full bg-[#37474f] flex items-center justify-center">
                            <FiUsers className="text-5xl text-gray-400" />
                        </div>
                    )}

                    <div className="flex items-center gap-3 mt-4 px-5">
                        {isEditing && isAdmin ? (
                            <div className="flex flex-col gap-3">
                                <input
                                    value={newName}
                                    onChange={e => setNewName(e.target.value)}
                                    maxLength={100}
                                    autoFocus
                                    disabled={isRenaming}
                                    className="w-full bg-[#202c33] px-3 py-2 rounded-lg outline-none border border-[#25d366]"
                                />

                                <div className="flex justify-end gap-3">
                                    <button
                                        onClick={() => setIsEditing(false)}
                                        disabled={isRenaming}
                                        className="text-sm text-gray-400 hover:text-white"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        onClick={handleRenameGroup}
                                        disabled={isRenaming || !newName.trim()}
                                        className="bg-[#00a884] px-4 py-2 rounded-lg text-sm disabled:opacity-50"
                                    >
                                        {isRenaming ? "Saving..." : "Save"}
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <h2 className="text-xl font-medium break-all">
                                    {conversation.name}
                                </h2>

                                {isAdmin && (
                                    <FiEdit2
                                        onClick={() => {
                                            setNewName(conversation.name);
                                            setIsEditing(true);
                                        }}
                                        className="cursor-pointer text-gray-400 hover:text-white shrink-0"
                                    />
                                )}
                            </>
                        )}
                    </div>

                    <p className="text-sm text-gray-400 mt-2">
                        Group · {conversation.participants.length} members
                    </p>
                </div>

                {/* Participants */}
                <div className="py-4">
                    <h3 className="px-5 py-2 text-sm text-[#25d366]">
                        {conversation.participants.length} members
                    </h3>

                    {isAdmin && (
                        <button className="flex items-center gap-4 w-full px-5 py-4 hover:bg-[#202c33]" onClick={() => setIsAddMembersOpen(true)}>
                            <div className="w-10 h-10 rounded-full bg-[#00a884] flex items-center justify-center">
                                <FiUserPlus />
                            </div>
                            Add members
                        </button>
                    )}

                    {conversation.participants.filter(Boolean).map(participant => {
                        const isParticipantAdmin = admins.includes(
                            participant._id
                        );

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
                                                    prev === participant._id ? null : participant._id
                                                )
                                            }
                                        />

                                        {activeMenuId === participant._id && (
                                            <div className="absolute right-0 top-6 z-20 w-40 bg-[#233138] rounded-lg shadow-xl">
                                                <button
                                                    onClick={() => {
                                                        setMemberToRemove(participant);
                                                        setActiveMenuId(null);
                                                    }}
                                                    disabled={conversation.participants.length <= 2}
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
                </div>

                {/* Leave group */}
                <button className="flex items-center gap-4 w-full px-5 py-5 text-red-400 border-t border-gray-700 hover:bg-[#202c33]">
                    <FiLogOut />
                    Leave group
                </button>

            </div>
            {isAdmin && isAddMembersOpen && (
                <AddMembersModal
                    conversation={conversation}
                    onClose={() => setIsAddMembersOpen(false)}
                    onMembersAdded={fetchConversations}
                />
            )}
            {memberToRemove && isAdmin && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center">
                    <div className="w-[380px] bg-[#202c33] rounded-xl p-6 shadow-xl">
                        <h2 className="text-lg font-semibold">
                            Remove member?
                        </h2>

                        <p className="text-gray-400 mt-3 text-sm">
                            Remove {memberToRemove.name} from {conversation.name}?
                        </p>

                        <div className="flex justify-end gap-4 mt-6">
                            <button
                                onClick={() => setMemberToRemove(null)}
                                disabled={isRemoving}
                                className="text-gray-400 hover:text-white"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleRemoveMember}
                                disabled={isRemoving}
                                className="bg-red-600 hover:bg-red-700 px-5 py-2 rounded-lg disabled:opacity-50"
                            >
                                {isRemoving ? "Removing..." : "Remove"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </aside>
    );
}

export default GroupInfoPanel;