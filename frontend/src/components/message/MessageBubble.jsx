import { useAuthStore } from "../../stores/auth.store";
import ImageMessage from "./ImageMessage";
import AudioMessage from "./AudioMessage";
import ViewOnceMessage from "./ViewOnceMessage";

function MessageBubble({ message , isGroup }) {
    const user = useAuthStore((state) => state.user);
    const currentUserId = user?._id || user?.id;
    const senderId = typeof message.senderId === "object" ? message.senderId?._id : message.senderId;

    const isOwnMessage = !!currentUserId && senderId === currentUserId;

    const time = new Date(message.createdAt).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    return (
      <div className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}>
        <div
          className={`max-w-[75%] px-3 py-2 rounded-lg shadow-sm ${
            isOwnMessage
              ? "bg-[#005c4b] rounded-tr-none"
              : "bg-[#202c33] rounded-tl-none"
          }`}
        >
          {isGroup && !isOwnMessage && (
            <p className="text-xs font-semibold text-[#53bdeb] mb-1">
              {message.senderId?.name || "Unknown user"}
            </p>
          )}

          {message.isDeleted ? (
            <p className="text-sm italic text-gray-400">
              This message was deleted
            </p>
          ) : (
            <>
              {message.type === "image" && !message.viewOnce && (
                <ImageMessage message={message} />
              )}
              {message.type === "audio" && <AudioMessage message={message} />}

              {message.type === "image" && message.viewOnce && (
                <ViewOnceMessage
                  message={message}
                  isOwnMessage={isOwnMessage}
                />
              )}

              {message.content && !message.viewOnce && (
                <p className="text-sm text-[#e9edef] whitespace-pre-wrap wrap-break-word">
                  {message.content}
                </p>
              )}
            </>
          )}

          <div className="flex justify-end mt-1">
            <span className="text-[10px] text-[#8696a0]">{time}</span>
          </div>
        </div>
      </div>
    );

}

export default MessageBubble;
