function MessageList() {
    return (
        <div className="flex-1 overflow-y-auto bg-[#0b141a] flex items-center justify-center">
            <div className="bg-[#182229] px-5 py-3 rounded-lg text-sm text-gray-400">
                No messages yet. Start a conversation!
            </div>
        </div>
    );
}

export default MessageList;