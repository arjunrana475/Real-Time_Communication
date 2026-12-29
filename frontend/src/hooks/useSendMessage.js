import { useState, useRef } from "react";
import { useAuthStore } from "../stores/auth.store";
import {
  sendTextMessage,
  sendImageMessage,
  sendAudioMessage,
} from "../api/message.api";
import { useMessageStore } from "../stores/message.store";
import { useConversationStore } from "../stores/conversation.store";
import toast from "react-hot-toast";

export const useSendMessage = (conversationId) => {
  const sendingRef = useRef(false);
  const [isSending, setIsSending] = useState(false);
  const appendMessage = useMessageStore((state) => state.appendMessage);
 const updateLatestMessage = useConversationStore(
   (state) => state.updateLatestMessage,
 );

  const handleSendText = async (content) => {
    if (!conversationId || !content.trim() || isSending) return false;
    return executeSend(() => sendTextMessage(conversationId, content.trim()) );
  };
    
    const handleSendImage = async ( image, content = "",  viewOnce = false, ) => {
        if (!conversationId || !image || isSending) return false;
        return executeSend(() => sendImageMessage(conversationId, image, content, viewOnce) );
    };

    const handleSendAudio = async (audio) => {
       if (!conversationId || !audio || isSending) return false;
        return executeSend(() => sendAudioMessage(conversationId, audio));
    };
    
const executeSend = async (apiCall) => {
  if (sendingRef.current) return false;
  sendingRef.current = true;
  setIsSending(true);
  const sessionVersion = useAuthStore.getState().sessionVersion;

  const isSameSession = () =>
    useAuthStore.getState().sessionVersion === sessionVersion;
    try {
      const response = await apiCall();
      if (!isSameSession()) return false;
      const message = response.data;
      appendMessage(conversationId, message);
      updateLatestMessage(conversationId, message);
      return true;
    } catch (error) {
      if (isSameSession()) {
        toast.error("Failed to send messages");
      }
      return false;
    } finally {
      setIsSending(false);
      sendingRef.current = false;
    }
};
    
    return {
      isSending,
      handleSendText,
      handleSendImage,
      handleSendAudio,
    };

};


