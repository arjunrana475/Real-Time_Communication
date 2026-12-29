import { useState, useRef } from "react";
import EmojiPicker from "emoji-picker-react";
import { useSendMessage } from "../../hooks/useSendMessage";
import {
  FiSmile,
  FiPaperclip,
  FiMic,
  FiSend,
  FiImage,
  FiHeadphones,
} from "react-icons/fi";
import toast from "react-hot-toast";
import ImagePreviewModal from "./ImagePreviewModal";

function MessageInput({ conversationId }) {
  const [showEmojiPicker, setShowEmojiPicker] = useState(false); 
    const [content, setContent] = useState("");
    const fileInputRef = useRef(null);
    const [selectedImage, setSelectedImage] = useState(null);

    const audioInputRef = useRef(null);
    const [showAttachments, setShowAttachments] = useState(false);

const { handleSendText, handleSendImage, handleSendAudio, isSending } =
  useSendMessage(conversationId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() || isSending) return;
    const success = await handleSendText(content);
    if (success)  setContent("");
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
    if (success)    setSelectedImage(null);
 };
    
const handleAudioSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file || isSending) return;

  const allowedTypes = [
    "audio/mpeg",
    "audio/wav",
    "audio/x-wav",
    "audio/ogg",
    "audio/webm",
    "audio/mp4",
    "audio/x-m4a",
    "audio/opus",
  ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Unsupported audio format");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Audio size must not exceed 10 MB");
      return;
    }
    await handleSendAudio(file);
};
    return (
      <>
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-4 bg-[#202c33] px-4 py-3"
        >
          <div className="relative">
            <button
              type="button"
              disabled={isSending}
              onClick={() => {
                setShowEmojiPicker((prev) => !prev);
                setShowAttachments(false);
              }}
              className="text-[#8696a0] hover:text-white transition"
            >
              <FiSmile size={24} />
            </button>

            {showEmojiPicker && (
              <div className="absolute bottom-12 left-0 z-30">
                <EmojiPicker
                  theme="dark"
                  width={320}
                  height={400}
                  onEmojiClick={(emojiData) => {
                    if (isSending) return;

                    setContent((prev) => {
                      const next = prev + emojiData.emoji;
                      return next.length <= 5000 ? next : prev;
                    });
                  }}
                />
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              disabled={isSending}
              onClick={() => {
                setShowAttachments((prev) => !prev);
                setShowEmojiPicker(false);
              }}
              className="text-[#8696a0] hover:text-white transition disabled:opacity-50"
            >
              <FiPaperclip size={24} />
            </button>

            {showAttachments && (
              <div className="absolute bottom-12 left-0 w-44 bg-[#233138] rounded-xl shadow-xl p-2 z-20">
                <button
                  type="button"
                  onClick={() => {
                    setShowAttachments(false);
                    fileInputRef.current?.click();
                  }}
                  className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-[#374248]"
                >
                  <FiImage className="text-purple-400" size={22} />
                  Photo
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowAttachments(false);
                    audioInputRef.current?.click();
                  }}
                  className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-[#374248]"
                >
                  <FiHeadphones className="text-orange-400" size={22} />
                  Audio
                </button>
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageSelect}
            className="hidden"
          />
          <input
            ref={audioInputRef}
            type="file"
            accept="audio/*"
            onChange={handleAudioSelect}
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
