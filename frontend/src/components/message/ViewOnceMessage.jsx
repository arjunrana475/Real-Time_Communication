import { useState, useRef, useEffect } from "react";
import { openViewOnce } from "../../api/message.api";
import { useAuthStore } from "../../stores/auth.store";
import { useMessageStore } from "../../stores/message.store";
import { FiX, FiCheckCircle, FiChevronRight } from "react-icons/fi";
import toast from "react-hot-toast";

function ViewOnceMessage({ message, isOwnMessage }) {
  const user = useAuthStore((state) => state.user);
  const currentUserId = user?._id || user?.id;

  const updateMessage = useMessageStore((state) => state.updateMessage);

  const [imageUrl, setImageUrl] = useState("");
  const [isOpening, setIsOpening] = useState(false);

  const openingRef = useRef(false);

    const hasViewed = message.viewedBy?.includes(currentUserId) ?? false;
    
    const urlRef = useRef(null);
    const activeRef = useRef(false);

    useEffect(() => {
      activeRef.current = true;

      return () => {
        activeRef.current = false;

        if (urlRef.current) {
          URL.revokeObjectURL(urlRef.current);
          urlRef.current = null;
        }
      };
    }, []);

    const handleOpen = async () => {
      if (!currentUserId || isOwnMessage || hasViewed || openingRef.current)
        return;

      openingRef.current = true;
      setIsOpening(true);

      try {
        const blob = await openViewOnce(message._id);

        updateMessage(message.conversationId, message._id, {
          viewedBy: [...new Set([...(message.viewedBy || []), currentUserId])],
        });

        if (!activeRef.current) return;

        urlRef.current = URL.createObjectURL(blob);
        setImageUrl(urlRef.current);
      } catch (error) {
        if (activeRef.current) {
          toast.error("Unable to open photo");
        }
      } finally {
        openingRef.current = false;

        if (activeRef.current) setIsOpening(false);
      }
    };

    const handleClose = () => {
      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current);
        urlRef.current = null;
      }

      setImageUrl("");
    };

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        disabled={!currentUserId || isOwnMessage || hasViewed || isOpening}
        className="flex items-center gap-3 min-w-40 py-2 text-[#e9edef]"
      >
        {hasViewed ? (
          <FiCheckCircle size={22} className="text-gray-400" />
        ) : (
          <span className="w-6 h-6 border-2 border-dashed rounded-full flex items-center justify-center">
            1
          </span>
        )}

        <span className={hasViewed ? "italic text-gray-400" : ""}>
          {isOpening ? "Opening..." : hasViewed ? "Opened" : "Photo"}
        </span>

        {!isOwnMessage && !hasViewed && !isOpening && (
          <FiChevronRight className="ml-auto" />
        )}
      </button>

      {imageUrl && (
        <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
          <button
            type="button"
            onClick={handleClose}
            className="absolute top-5 right-5 text-white hover:text-gray-400"
            aria-label="Close photo"
          >
            <FiX size={28} />
          </button>

          <img
            src={imageUrl}
            alt="View once photo"
            className="max-w-[95vw] max-h-[85vh] object-contain"
            draggable={false}
          />
        </div>
      )}
    </>
  );
}

export default ViewOnceMessage;
