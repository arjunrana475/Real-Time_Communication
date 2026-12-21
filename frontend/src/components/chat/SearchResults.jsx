import { FaUserCircle } from "react-icons/fa";

function SearchResults({ searchResults, isSearching, onStartChat }) {
    return (
        <div>
            <h3 className="px-4 py-3 text-sm text-[#25d366] font-medium">
                Search results
            </h3>

            {isSearching ? (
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
                        onClick={() => onStartChat(user._id)}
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
    );
}

export default SearchResults;