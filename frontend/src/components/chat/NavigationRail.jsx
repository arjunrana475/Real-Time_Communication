import { FaUserCircle } from "react-icons/fa";
import { FiMessageSquare, FiUsers, FiSettings } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

function NavigationRail() {
    const navigate = useNavigate();

    return (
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
    );
}

export default NavigationRail;