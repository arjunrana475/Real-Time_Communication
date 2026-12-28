import { useMessages } from "../../hooks/useMessages";
import { useRef , useLayoutEffect } from "react";

function MessageList({ conversationId }) {
    const { messages, isLoading, hasMore, loadOlderMessages } = useMessages(conversationId);
    const containerRef = useRef(null);
    const hasInitiallyScrolled = useRef(false);
    const isNearBottomRef = useRef(true);
    const previousScrollRef = useRef(null);

   const handleScroll = (e) => {
       const container = e.currentTarget;
       const distanceFromBottom =
         container.scrollHeight - container.scrollTop - container.clientHeight;

       isNearBottomRef.current = distanceFromBottom < 100;
       if (container.scrollTop < 100 && hasMore && !isLoading) {
           previousScrollRef.current = {
             height: container.scrollHeight,
             top: container.scrollTop,
           };
           loadOlderMessages();
       }
   };
    
    useLayoutEffect(() => {
      if (isLoading || !containerRef.current) return;

      const container = containerRef.current;

      // 1. Initial scrolling
      if (!hasInitiallyScrolled.current && messages.length > 0) {
        container.scrollTop = container.scrollHeight;
        hasInitiallyScrolled.current = true;
        return;
      }

      // 2. Preserve position when loading older messages
      if (previousScrollRef.current) {
        const previous = previousScrollRef.current;
        const heightDifference = container.scrollHeight - previous.height;

        container.scrollTop = previous.top + heightDifference;
        previousScrollRef.current = null;
        return;
      }

      // 3. Auto-scroll for new messages
      if (isNearBottomRef.current) {
        container.scrollTop = container.scrollHeight;
      }
    }, [messages, isLoading]);
    
  return (
    <div
      className="min-h-0 flex-1 overflow-y-auto bg-[#0b141a] px-6 py-4"
      onScroll={handleScroll} ref={containerRef}
    >
      {isLoading && messages.length === 0 ? (
        <p className="text-center text-gray-400">Loading messages...</p>
      ) : messages.length === 0 ? (
        <div className="h-full flex items-center justify-center">
          <div className="bg-[#182229] px-5 py-3 rounded-lg text-sm text-gray-400">
            No messages yet. Start a conversation!
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {messages.map((message) => (
            <div key={message._id} className="text-gray-200">
              {message.content}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MessageList;