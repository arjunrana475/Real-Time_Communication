import { FaWhatsapp } from "react-icons/fa";

function EmptyChat() {
    return (
        <main className="flex-1 flex flex-col items-center justify-center bg-[#0b141a]">
            <FaWhatsapp className="text-8xl text-[#25d366] mb-6" />

            <h2 className="text-3xl font-light mb-3">
                WhatsApp Clone
            </h2>

            <p className="text-gray-400 text-sm">
                Select a conversation to start chatting
            </p>
        </main>
    );
}

export default EmptyChat;