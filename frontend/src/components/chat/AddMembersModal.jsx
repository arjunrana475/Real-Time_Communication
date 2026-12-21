import { useState } from "react";
import { useUserSearch } from "../../hooks/useUserSearch";
import { addGroupMembers } from "../../api/conversation.api";
import toast from "react-hot-toast";
import { FiX, FiSearch, FiCheck } from "react-icons/fi";
import { FaUserCircle } from "react-icons/fa";

function AddMembersModal({ conversation, onClose, onMembersAdded }) {
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [isAdding, setIsAdding] = useState(false);

    const {
        searchQuery,
        setSearchQuery,
        searchResults,
        isSearching
    } = useUserSearch();

    const existingMemberIds = new Set(
        conversation.participants.filter(Boolean).map(user => user._id)
    );

    const availableUsers = searchResults.filter(
        user => !existingMemberIds.has(user._id)
    );

    const toggleUser = (user) => {
        setSelectedUsers(prev =>
            prev.some(u => u._id === user._id)
                ? prev.filter(u => u._id !== user._id):[...prev, user]
        );
    };
    const handleAddMembers = async () => {
        if (!selectedUsers.length || isAdding) return;
        setIsAdding(true);
        try {
            const participants = selectedUsers.map(user => user._id);
            await addGroupMembers(conversation._id, participants);
            toast.success("Members added successfully");
            try {
                await onMembersAdded();
            } catch (error) {
                toast.error("Members added, but failed to refresh. Reload the page.");
            }
            onClose();
        } catch (error) {
            toast.error( error.response?.data?.message || "Failed to add members");
        } finally {
            setIsAdding(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center">
            <div className="w-[440px] bg-[#111b21] rounded-xl shadow-xl overflow-hidden">

                {/* Header */}
                <div className="flex items-center justify-between p-5 bg-[#202c33]">
                    <h2 className="text-lg font-semibold">Add Members</h2>
                    <FiX
                        onClick={() => !isAdding && onClose()}
                        className="text-xl cursor-pointer text-gray-400 hover:text-white"
                    />
                </div>

                {/* Search */}
                <div className="p-4">
                    <div className="flex items-center gap-3 bg-[#202c33] rounded-lg px-4 py-3">
                        <FiSearch className="text-gray-400" />
                        <input
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            placeholder="Search users..."
                            className="bg-transparent outline-none w-full"
                        />
                    </div>
                </div>

                {/* Selected users */}
                <div className="flex flex-wrap gap-2 px-4 max-h-28 overflow-y-auto">
                    {selectedUsers.map(user => (
                        <div
                            key={user._id}
                            className="flex items-center gap-2 bg-[#005c4b] rounded-full px-3 py-1 text-sm"
                        >
                            {user.name}
                            <FiX
                                onClick={() => !isAdding && toggleUser(user)}
                                className="cursor-pointer"
                            />
                        </div>
                    ))}
                </div>

                {/* Search results */}
                <div className="h-64 overflow-y-auto py-3">
                    {isSearching ? (
                        <p className="text-center text-gray-400 py-5">
                            Searching...
                        </p>
                    ) : availableUsers.length === 0 ? (
                        <p className="text-center text-gray-400 py-5">
                            {searchQuery.trim()
                                ? "No available users found"
                                : "Search for users to add"}
                        </p>
                    ) : (
                        availableUsers.map(user => {
                            const isSelected = selectedUsers.some(
                                u => u._id === user._id
                            );

                            return (
                                <button
                                    key={user._id}
                                    onClick={() => toggleUser(user)}
                                    disabled={isAdding}
                                    className="flex items-center gap-3 w-full px-5 py-3 hover:bg-[#202c33]"
                                >
                                    {user.image ? (
                                        <img
                                            src={user.image}
                                            className="w-11 h-11 rounded-full object-cover"
                                            alt={user.name}
                                        />
                                    ) : (
                                        <FaUserCircle className="w-11 h-11 text-gray-400" />
                                    )}

                                    <div className="flex-1 text-left">
                                        <p>{user.name}</p>
                                        <p className="text-xs text-gray-400">
                                            @{user.username}
                                        </p>
                                    </div>

                                    <div className={`w-5 h-5 rounded border flex items-center justify-center ${isSelected
                                            ? "bg-[#00a884] border-[#00a884]"
                                            : "border-gray-500"
                                        }`}>
                                        {isSelected && <FiCheck />}
                                    </div>
                                </button>
                            );
                        })
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-700">
                    <button
                        onClick={handleAddMembers}
                        disabled={!selectedUsers.length || isAdding}
                        className="w-full bg-[#00a884] hover:bg-[#008f72] py-3 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isAdding
                            ? "Adding..."
                            : `Add Members (${selectedUsers.length})`}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default AddMembersModal;