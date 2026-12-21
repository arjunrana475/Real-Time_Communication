import { useState } from "react";
import { FiUsers, FiEdit2 } from "react-icons/fi";
import { renameGroup } from "../../api/conversation.api";
import { useConversationStore } from "../../stores/conversation.store";
import toast from "react-hot-toast";

function GroupDetails({ conversation, isAdmin }) {
    const [isEditing, setIsEditing] = useState(false);
    const [newName, setNewName] = useState("");
    const [isRenaming, setIsRenaming] = useState(false);

    const updateConversation = useConversationStore(
        state => state.updateConversation
    );

    const handleRenameGroup = async () => {
        const name = newName.trim();

        if (!isAdmin || !name || name.length > 100 || isRenaming) return;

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
            toast.error(
                error.response?.data?.message || "Failed to rename group"
            );
        } finally {
            setIsRenaming(false);
        }
    };

    return (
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
    );
}

export default GroupDetails;