import { useState, useRef, useEffect } from "react";

export const useVoiceRecorder = () => {
  const [duration, setDuration] = useState(0);
  const [status, setStatus] = useState("idle"); // state-machine-based design
  const [audioFile, setAudioFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(""); // Temporary browser URL used to play the recording before sending.\
  const streamRef = useRef(null);

  // MediaRecorder provides recorded audio through an event called dataavailable.Each piece of recorded audio is called a chunk. These chunks are Blob objects containing binary audio data.
  const mediaRecorderRef = useRef(null);

  const chunksRef = useRef([]);
  const timerRef = useRef(null); //This ref will store the interval ID,so we can stop the timer using clearInterval().

    const isStartingRef = useRef(false);

    const startRecording = async () => {
      if (isStartingRef.current || status !== "idle") return;
        isStartingRef.current = true;
        setStatus("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      streamRef.current = stream;

      const recorder = new MediaRecorder(stream); // MediaRecorder is a built-in browser Web API, accessible through JavaScript.
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
        //- ondataavailable — Built-in event handler triggered when recorded audio data becomes available.
        // - event.data — A Blob containing recorded audio.
        // - event.data.size — Size of the chunk in bytes
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(chunksRef.current, {
          // new Blob() — Combines the recorded chunks.
          type: recorder.mimeType, // Specifies the recording's media format, such as audio/webm.
        });
        const mimeType = recorder.mimeType.split(";")[0];

        const extension =
          mimeType === "audio/mp4"
            ? "m4a"
            : mimeType === "audio/ogg"
              ? "ogg"
              : "webm";

        const file = new File([audioBlob], `voice-note.${extension}`, {
          type: mimeType,
        });

        setAudioFile(file);
        const url = URL.createObjectURL(file); //built-in browser method that generates a temporary URL for a Blob or File.
        setPreviewUrl(url);
        setStatus("preview");
      };

      recorder.start();
      setStatus("recording");
      setDuration(0);

      timerRef.current = setInterval(() => {
        //stores the interval ID so we can stop it later.
        setDuration((prev) => prev + 1); //functional state update, which avoids stale state.
      }, 1000);
    } catch (error) {
      console.error("Microphone access failed:", error);
    } finally {
        isStartingRef.current = false;
        setStatus("idle");
    }
  };

  const stopRecording = () => {
    try {
      const recorder = mediaRecorderRef.current;
      if (!recorder || recorder.state !== "recording") return;
      recorder.stop();

      clearInterval(timerRef.current); // stops the timer but doesn't erase the stored ID.
      timerRef.current = null; // Reference Cleanup : Assigning null explicitly indicates that there is no active timer.

      streamRef.current?.getTracks().forEach((track) => track.stop()); //The ?. operator is called optional chaining.
      streamRef.current = null;
    } catch (error) {
      console.error("Failed to stop recording :", error);
    }
  };
    
   const discardRecording = () => {
     setPreviewUrl("");
     setAudioFile(null);
     chunksRef.current = [];
     setDuration(0);
     setStatus("idle");
   };

    
   useEffect(() => {
     return () => {
       if (previewUrl) {
         URL.revokeObjectURL(previewUrl);
       }
     };
   }, [previewUrl]);
    
    
    useEffect(() => {
      return () => {
        const recorder = mediaRecorderRef.current;
        if (recorder) {
          recorder.onstop = null;
          recorder.ondataavailable = null;
          if(recorder.state !== "inactive")  recorder.stop();
        }

        clearInterval(timerRef.current);
        streamRef.current?.getTracks().forEach((track) => track.stop());
      };
    }, []);

};
