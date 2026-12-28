import { useState, useEffect } from "react";
import { FiX, FiSend } from "react-icons/fi";

function ImagePreviewModal({ image, onClose, onSend, isSending }) {
  const [caption, setCaption] = useState("");
  const [viewOnce, setViewOnce] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    const url = URL.createObjectURL(image);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [image]);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="bg-[#202c33] w-full max-w-xl rounded-xl overflow-hidden">
        <div className="flex items-center justify-between p-4">
          <h2 className="text-lg font-medium">Send image</h2>

          <button
            type="button"
            onClick={onClose}
            disabled={isSending}
            className="text-gray-400 hover:text-white disabled:opacity-50"
          >
            <FiX size={24} />
          </button>
        </div>

        <div className="bg-[#0b141a] flex justify-center p-4">
          <img
            src={previewUrl}
            alt="Image preview"
            className="max-h-[50vh] max-w-full object-contain rounded-lg"
          />
        </div>

        <div className="p-4 space-y-4">
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Add a caption..."
            maxLength={5000}
            disabled={isSending}
            className="w-full bg-[#2a3942] rounded-lg px-4 py-3 outline-none"
          />

          <div className="flex items-center justify-between">
            <button
              type="button"
              disabled={isSending}
              onClick={() => setViewOnce(!viewOnce)}
              className={`flex items-center gap-2 text-sm ${
                viewOnce ? "text-[#00a884]" : "text-gray-400"
              }`}
            >
              <span className="border-2 rounded-full w-7 h-7 flex items-center justify-center">
                1
              </span>
              View once {viewOnce ? "enabled" : "disabled"}
            </button>

            <button
              type="button"
              disabled={isSending}
              onClick={() => onSend(image, caption, viewOnce)}
              className="bg-[#00a884] hover:bg-[#008f72] rounded-full p-4 disabled:opacity-50"
            >
              {isSending ? "Sending..." : <FiSend size={22} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ImagePreviewModal;
