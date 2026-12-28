import { useState ,useRef} from "react";
import { useSendMessage } from "../../hooks/useSendMessage";
import { FiSmile, FiPaperclip, FiMic, FiSend } from "react-icons/fi";
import toast from "react-hot-toast";
import ImagePreviewModal from "./ImagePreviewModal";

function MessageInput({ conversationId }) {
    const [content, setContent] = useState("");
    const fileInputRef = useRef(null);
    const [selectedImage, setSelectedImage] = useState(null);
    

  const { handleSendText, isSending, handleSendImage } =
    useSendMessage(conversationId);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim() || isSending) return;

    const success = await handleSendText(content);

    if (success) {
      setContent("");
    }
  };
    
 const handleImageSelect = (e) => {
   const file = e.target.files?.[0];
   e.target.value = ""; // allows the same file to trigger onChange again.

   if (!file) return;

   const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

   if (!allowedTypes.includes(file.type)) {
     toast.error("Only JPEG, PNG and WebP images are allowed");
     return;
   }

   if (file.size > 5 * 1024 * 1024) {
     toast.error("Image size must not exceed 5 MB");
     return;
   }

   setSelectedImage(file);
 };
    
 const handleImageSubmit = async (image, caption, viewOnce) => {
    const success = await handleSendImage(image, caption, viewOnce);

    if (success) {
        setSelectedImage(null);
    }
};
    return (
      <>
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-4 bg-[#202c33] px-4 py-3"
        >
          <button
            type="button"
            className="text-[#8696a0] hover:text-white transition"
          >
            <FiSmile size={24} />
          </button>

          <button
            type="button"
            disabled={isSending}
            onClick={() => fileInputRef.current?.click()}
            className="text-[#8696a0] hover:text-white transition disabled:opacity-50"
          >
            <FiPaperclip size={24} />
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageSelect}
            className="hidden"
          />

          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Type a message"
            disabled={isSending}
            maxLength={5000}
            className="flex-1 min-w-0 bg-[#2a3942] text-[#e9edef]
                 px-4 py-3 rounded-lg outline-none text-sm
                 placeholder:text-[#8696a0] disabled:opacity-60"
          />

          <button
            type={content.trim() ? "submit" : "button"}
            disabled={isSending}
            className="text-[#8696a0] hover:text-[#00a884]
                 transition disabled:opacity-50"
          >
            {content.trim() ? <FiSend size={24} /> : <FiMic size={24} />}
          </button>
        </form>
        {selectedImage && (
          <ImagePreviewModal
            image={selectedImage}
            onClose={() => setSelectedImage(null)}
            onSend={handleImageSubmit}
            isSending={isSending}
          />
        )}
      </>
    );
}

export default MessageInput;
