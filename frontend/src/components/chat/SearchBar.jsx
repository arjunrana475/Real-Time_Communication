import { FiSearch } from "react-icons/fi";

function SearchBar({ searchQuery, setSearchQuery }) {
    return (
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
    );
}

export default SearchBar;