import TempHeader from "./TempHeader";
import SearchBar from "./SearchBar";
import SearchResults from "./SearchResults";
import ConversationList from "./ConversationList";
import { useUserSearch } from "../../hooks/useUserSearch";
import { useConversations } from "../../hooks/useConversations";
import CreateGroupModal from "../group/CreateGroupModal.jsx";
import { useState } from "react";

function Sidebar() {
    const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
    const {
        searchQuery,
        setSearchQuery,
        searchResults,
        isSearching,
        clearSearch
    } = useUserSearch();

    const {
        conversations,
        isLoading,
        activeConversationId,
        setActiveConversationId,
        handleStartChat,
        fetchConversations
    } = useConversations();

    const handleGroupCreated = async (conversationId) => {
        await fetchConversations();
        setActiveConversationId(conversationId);
        clearSearch();
    };

    const onStartChat = async (receiverId) => {
        const success = await handleStartChat(receiverId);

        if (success) clearSearch();
    };

    return (
        <aside className="w-[380px] shrink-0 bg-[#111b21] border-r border-gray-700 flex flex-col">

            <TempHeader
                onCreateGroup={() => setIsGroupModalOpen(true)}
            />

            <SearchBar
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
            />

            <div className="flex-1 overflow-y-auto">
                {searchQuery.trim() ? (
                    <SearchResults
                        searchResults={searchResults}
                        isSearching={isSearching}
                        onStartChat={onStartChat}
                    />
                ) : (
                    <ConversationList
                        conversations={conversations}
                        isLoading={isLoading}
                        activeConversationId={activeConversationId}
                        onSelect={setActiveConversationId}
                    />
                )}
            </div>
            {isGroupModalOpen && (
                <CreateGroupModal
                    onClose={() => setIsGroupModalOpen(false)}
                    onGroupCreated={handleGroupCreated}
                />
            )}
        </aside>
    );
}

export default Sidebar;