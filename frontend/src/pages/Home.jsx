import { FaWhatsapp, FaUserCircle } from "react-icons/fa";
import { FiMessageSquare, FiUsers, FiSettings, FiSearch, FiPlus } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { getConversations, createPrivateConversation } from "../api/conversation.api";
import { useConversationStore } from "../stores/conversation.store";
import { useAuthStore } from "../stores/auth.store";
import { useEffect ,useState} from "react";
import toast from "react-hot-toast";
import { searchUsers } from "../api/user.api";
import { useDebounce } from "../hooks/useDebounce";

function Home() {
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const debouncedQuery = useDebounce(searchQuery.trim(), 500);

    const navigate = useNavigate();
    const isLoading = useConversationStore(state => state.isLoading);
    const { conversations, setConversations, setLoading, setHasMore, setActiveConversationId } = useConversationStore();

    const user = useAuthStore(state => state.user);
    const currentUserId = user?._id || user?.id;

    const fetchConversations = async () => {
        setLoading(true);
        try {
            const response = await getConversations();
            setConversations(response.conversations);
            setHasMore(response.hasMore);
        } catch (error) {
            toast.error("Failed to fetch conversations");
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchConversations();
    }, []);

    const getConversationDetails = (conversation) => {
        if (conversation.type === "group") {
            return {
                name: conversation.name,
                image: conversation.image
            };
        }
        const otherUser = conversation.participants.find(
            participant => participant?._id !== currentUserId && participant
        );
        return {
            name: otherUser?.name || "Unknown User",
            image: otherUser?.image || ""
        };
    };

    useEffect(() => {
        if (!debouncedQuery) {
            setSearchResults([]);
            setIsSearching(false);
            return;
        }
        let active = true; //An older API request might finish after a newer request and overwrite its results. The cleanup function prevents this race condition.
        const fetchUsers = async () => {
            setIsSearching(true);
            try {
                const response = await searchUsers(debouncedQuery);
                if (active) {
                    setSearchResults(response.users);
                }
            } catch (error) {
                if (active) {
                    setSearchResults([]);
                    toast.error("Failed to search users");
                }
            } finally {
                if (active) setIsSearching(false);
            }
        };
        fetchUsers();
        return () => {
            active = false;
        };
    }, [debouncedQuery]);

    const handleStartChat = async (receiverId) => {
        setLoading(true);
        try {
            const response = await createPrivateConversation(receiverId);
            await fetchConversations(); // refetching after mutation
            setActiveConversationId(response.conversation._id);
            setSearchQuery("");
            setSearchResults([]);
        } catch (error) {
            toast.error("Failed to start conversation");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex h-screen overflow-hidden bg-[#0b141a] text-white">

            {/* Navigation Rail */}
            <aside className="w-16 shrink-0 bg-[#202c33] flex flex-col items-center py-5 gap-7 border-r border-gray-700">
                <FiMessageSquare className="text-2xl text-[#25d366] cursor-pointer" />
                <FiUsers className="text-2xl text-gray-400 cursor-pointer hover:text-white" />

                <div className="flex-1" />

                <FiSettings className="text-2xl text-gray-400 cursor-pointer hover:text-white" />
                <FaUserCircle
                    onClick={() => navigate("/profile")}
                    className="text-3xl text-gray-400 cursor-pointer hover:text-white"
                />
            </aside>

            {/* Conversation Sidebar */}
            <aside className="w-[380px] shrink-0 bg-[#111b21] border-r border-gray-700 flex flex-col">

                <div className="flex items-center justify-between px-5 py-6">
                    <h1 className="text-2xl font-bold">Chats</h1>
                    <FiPlus className="text-2xl cursor-pointer hover:text-[#25d366]" />
                </div>

                <div className="mx-4 mb-4 flex items-center gap-3 bg-[#202c33] rounded-lg px-4 py-3">
                    <FiSearch className="text-gray-400" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search or start a new chat"
                        className="bg-transparent outline-none w-full text-sm"
                    />
                </div>

                {/* Conversations will appear here */}
                <div className="flex-1 overflow-y-auto">

                    {
                        searchQuery.trim() ? (
                            <div>
                                <h3 className="px-4 py-3 text-sm text-[#25d366] font-medium">
                                    Search results
                                </h3>

                                {isSearching || searchQuery.trim() !== debouncedQuery ? (
                                    <p className="text-gray-400 text-center text-sm mt-5">
                                        Searching...
                                    </p>
                                ) : searchResults.length === 0 ? (
                                    <p className="text-gray-400 text-center text-sm mt-5">
                                        No users found
                                    </p>
                                ) : (
                                    searchResults.map(user => (
                                        <div
                                            key={user._id}
                                            onClick={() => handleStartChat(user._id)}
                                            className="flex items-center gap-3 px-4 py-4 cursor-pointer hover:bg-[#202c33] transition"
                                        >
                                            {user.image ? (
                                                <img
                                                    src={user.image}
                                                    alt={user.name}
                                                    className="w-12 h-12 rounded-full object-cover"
                                                />
                                            ) : (
                                                <FaUserCircle className="w-12 h-12 text-gray-400" />
                                            )}

                                            <div className="min-w-0">
                                                <h3 className="font-medium truncate">
                                                    {user.name}
                                                </h3>
                                                <p className="text-sm text-gray-400">
                                                    @{user.username}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        ) : isLoading ? (
                        <p className="text-gray-400 text-sm text-center mt-10">
                            Loading conversations...
                        </p>
                    ) : conversations.length === 0 ? (
                        <p className="text-gray-500 text-sm text-center mt-10">
                            No conversations yet
                        </p>
                    ) : (
                        conversations.map(conversation => {
                            const { name, image } = getConversationDetails(conversation);

                            return (
                                <div
                                    key={conversation._id}
                                    className="flex items-center gap-3 px-4 py-4 cursor-pointer hover:bg-[#202c33] transition-colors"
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
                                        <h3 className="font-medium truncate">
                                            {name}
                                        </h3>
                                        <p className="text-sm text-gray-400 truncate mt-1">
                                            No messages yet
                                        </p>
                                    </div>
                                </div>
                            );
                        })
                    )}

                </div>

            </aside>

            {/* Chat Panel */}
            <main className="flex-1 flex flex-col items-center justify-center bg-[#0b141a]">
                <FaWhatsapp className="text-8xl text-[#25d366] mb-6" />

                <h2 className="text-3xl font-light mb-3">
                    WhatsApp Clone
                </h2>

                <p className="text-gray-400 text-sm">
                    Select a conversation to start chatting
                </p>
            </main>

        </div>
    );
}

export default Home;