import { useState, useRef, useEffect } from "react";
import { getMessageMedia } from "../../api/message.api";
import { FiPlay, FiHeadphones } from "react-icons/fi";
import toast from "react-hot-toast";

function AudioMessage({ message }) {
  const [audioUrl, setAudioUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const urlRef = useRef(null);
  const activeRef = useRef(false);
    const loadingRef = useRef(false);
    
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

    const handleLoadAudio = async () => {
      if (loadingRef.current || urlRef.current) return;

      loadingRef.current = true;
      setIsLoading(true);

      try {
        const blob = await getMessageMedia(message._id);

        if (!activeRef.current) return;

        urlRef.current = URL.createObjectURL(blob);
        setAudioUrl(urlRef.current);
      } catch (error) {
        if (activeRef.current) {
          toast.error("Failed to load audio");
        }
      } finally {
        loadingRef.current = false;

        if (activeRef.current) setIsLoading(false);
      }
    };

    return (
      <div className="flex items-center gap-3 w-64 max-w-full py-2">
        <div className="bg-[#00a884] rounded-full p-3 shrink-0">
          <FiHeadphones size={22} className="text-white" />
        </div>

        {audioUrl ? (
          <audio
            src={audioUrl}
            controls
            autoPlay
            className="w-full min-w-0 h-10"
            onError={() => toast.error("Unable to play audio")}
          />
        ) : (
          <button
            type="button"
            onClick={handleLoadAudio}
            disabled={isLoading}
            className="flex items-center gap-3 text-sm disabled:opacity-50"
          >
            <FiPlay size={22} />
            {isLoading ? "Loading audio..." : "Play audio"}
          </button>
        )}
      </div>
    );

}

export default AudioMessage;
