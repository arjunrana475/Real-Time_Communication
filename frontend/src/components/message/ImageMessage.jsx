import { useState, useEffect } from "react";
import { getMessageMedia } from "../../api/message.api";

function ImageMessage({ message }) {
  const [imageUrl, setImageUrl] = useState("");
  const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(false);
    
    useEffect(() => {
      //to retrieve a protected image from our backend and make it displayable in the browser.
      let active = true; //prevents stale state updates after unmounting
      let url = null;

      const fetchImage = async () => {
        setIsLoading(true);
        setError(false);
        setImageUrl("");

        try {
          const blob = await getMessageMedia(message._id); //requests the image from our backend.
          if (!active) return;
          url = URL.createObjectURL(blob); //creates a temporary browser URL.
          setImageUrl(url); //stores that URL so we can render:
        } catch (error) {
          if (active) setError(true);
        } finally {
          if (active) setIsLoading(false);
        }
      };

      fetchImage();

      return () => {
        //The cleanup prevents stale results but doesn't cancel the network request itself.
        active = false;

        if (url) URL.revokeObjectURL(url);
      };
    }, [message._id]);

    return (
      <div className="w-64 max-w-full">
        {isLoading ? (
          <div className="h-48 rounded-lg bg-black/20 animate-pulse flex items-center justify-center">
            <span className="text-sm text-gray-400">Loading image...</span>
          </div>
        ) : error ? (
          <div className="h-32 rounded-lg bg-black/20 flex items-center justify-center">
            <span className="text-sm text-red-400">Failed to load image</span>
          </div>
        ) : (
          <img
            src={imageUrl}
            alt="Shared image"
            onError={() => setError(true)}
            className="w-full max-h-80 object-contain rounded-lg"
          />
        )}
      </div>
    );
}

export default ImageMessage;
