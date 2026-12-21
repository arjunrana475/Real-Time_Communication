import NavigationRail from "../components/chat/NavigationRail";
import Sidebar from "../components/chat/Sidebar";
import ChatWindow from "../components/chat/ChatWindow";
function Home() {
    return (
        <div className="flex h-screen overflow-hidden bg-[#0b141a] text-white">
            <NavigationRail />
            <Sidebar />
            <ChatWindow />
        </div>
    );
}

export default Home;