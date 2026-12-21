import { useState } from "react";
import { useUserSearch } from "../../hooks/useUserSearch";
import { createGroupConversation } from "../../api/conversation.api";
import toast from "react-hot-toast";
import { FiX, FiSearch, FiCheck, FiUsers } from "react-icons/fi";
import { FaUserCircle } from "react-icons/fa";

const CreateGroupModal = ({ onClose, onGroupCreated }) => {
    const [groupName, setGroupName] = useState("");
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [isCreating, setIsCreating] = useState(false);
    const {
        searchQuery,
        setSearchQuery,
        searchResults,
        isSearching
    } = useUserSearch();

    const toggleUser = (user) => {
        setSelectedUsers(prev => {
            const exists = prev.some(u => u._id === user._id);
            if (exists)   return prev.filter(u => u._id !== user._id);
            return [...prev, user];
        });
    };

    const handleCreateGroup = async () => {
        if (isCreating) return;
        if (!groupName.trim()) {
            return toast.error("Enter a group name");
        }
        if (selectedUsers.length === 0) {
            return toast.error("Select at least one member");
        }
        setIsCreating(true);
        try {
            const participants = selectedUsers.map(user => user._id);
            const response = await createGroupConversation(
                groupName.trim(),
                participants
            );
            await onGroupCreated(response.conversation._id);//parent handles conversation refetching and selection.
            toast.success("Group created successfully");
            onClose();//parent controls modal visibility.
        } catch (error) {
            console.error("Group creation error:", error);
            console.log("Backend response:", error.response?.data);

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Failed to create group"
            );
        } finally {
            setIsCreating(false);
        }
    };


    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="w-full max-w-md bg-[#111b21] rounded-2xl shadow-2xl overflow-hidden">

                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-700">
                    <h2 className="text-xl font-semibold">Create Group</h2>
                    <button onClick={onClose} disabled={isCreating}>
                        <FiX className="text-2xl text-gray-400 hover:text-white" />
                    </button>
                </div>

                <div className="p-5 space-y-4">

                    {/* Group name */}
                    <input
                        value={groupName}
                        onChange={e => setGroupName(e.target.value)}
                        placeholder="Enter group name"
                        maxLength={100}
                        className="w-full bg-[#202c33] rounded-lg px-4 py-3 outline-none focus:ring-1 focus:ring-[#25d366]"
                    />

                    {/* Selected members */}
                    <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto">
                        {selectedUsers.map(user => (
                            <div
                                key={user._id}
                                className="flex items-center gap-2 bg-[#005c4b] rounded-full px-3 py-1.5 text-sm"
                            >
                                {user.name}
                                <FiX
                                    onClick={() => toggleUser(user)}
                                    className="cursor-pointer"
                                />
                            </div>
                        ))}
                    </div>

                    {/* Search */}
                    <div className="flex items-center gap-3 bg-[#202c33] rounded-lg px-4 py-3">
                        <FiSearch className="text-gray-400" />
                        <input
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            placeholder="Search members"
                            className="bg-transparent outline-none w-full text-sm"
                        />
                    </div>

                    {/* Search results */}
                    <div className="h-56 overflow-y-auto">
                        {isSearching ? (
                            <p className="text-center text-gray-400 mt-6">
                                Searching...
                            </p>
                        ) : searchResults.length === 0 ? (
                            <p className="text-center text-gray-400 mt-6">
                                {searchQuery.trim()
                                    ? "No users found"
                                    : "Search users to add members"}
                            </p>
                        ) : (
                            searchResults.map(user => {
                                const selected = selectedUsers.some(
                                    u => u._id === user._id
                                );

                                return (
                                    <button
                                        key={user._id}
                                        onClick={() => toggleUser(user)}
                                        className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-[#202c33] text-left"
                                    >
                                        {user.image ? (
                                            <img
                                                src={user.image}
                                                alt={user.name}
                                                className="w-10 h-10 rounded-full object-cover"
                                            />
                                        ) : (
                                            <FaUserCircle className="w-10 h-10 text-gray-400" />
                                        )}

                                        <div className="flex-1">
                                            <p>{user.name}</p>
                                            <p className="text-xs text-gray-400">
                                                @{user.username}
                                            </p>
                                        </div>

                                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${selected
                                                ? "bg-[#25d366] border-[#25d366] text-black"
                                                : "border-gray-500"
                                            }`}>
                                            {selected && <FiCheck />}
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>

                    {/* Create button */}
                    <button
                        onClick={handleCreateGroup}
                        disabled={
                            isCreating ||
                            !groupName.trim() ||
                            selectedUsers.length === 0
                        }
                        className="w-full flex items-center justify-center gap-2 bg-[#00a884] hover:bg-[#008f72] rounded-lg py-3 font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <FiUsers />
                        {isCreating
                            ? "Creating..."
                            : `Create Group (${selectedUsers.length + 1})`}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default CreateGroupModal
