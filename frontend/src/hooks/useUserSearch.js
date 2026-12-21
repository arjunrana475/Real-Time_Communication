import { useEffect, useState } from "react";
import { searchUsers } from "../api/user.api";
import { useDebounce } from "./useDebounce";
import toast from "react-hot-toast";

export const useUserSearch = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);

    const debouncedQuery = useDebounce(searchQuery.trim(), 500);

    useEffect(() => {
        if (debouncedQuery.length < 2) {
            setSearchResults([]);
            setIsSearching(false);
            return;
        }

        let active = true;

        const fetchUsers = async () => {
            setIsSearching(true);

            try {
                const response = await searchUsers(debouncedQuery);

                if (active) setSearchResults(response.users);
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

    const clearSearch = () => {
        setSearchQuery("");
        setSearchResults([]);
    };

    return {
        searchQuery,
        setSearchQuery,
        searchResults,
        isSearching:
            searchQuery.trim().length >= 2 &&
            (isSearching || searchQuery.trim() !== debouncedQuery),
        clearSearch
    };
};