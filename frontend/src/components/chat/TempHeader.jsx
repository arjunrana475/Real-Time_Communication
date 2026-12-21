import { FiPlus } from "react-icons/fi";

function SidebarHeader({ onCreateGroup }) {
    return (
        <div className="flex items-center justify-between px-5 py-6">
            <h1 className="text-2xl font-bold">Chats</h1>

            <button
                onClick={onCreateGroup}
                title="Create group"
                className="cursor-pointer hover:text-[#25d366]"
            >
                <FiPlus className="text-2xl" />
            </button>
        </div>
    );
}

export default SidebarHeader;