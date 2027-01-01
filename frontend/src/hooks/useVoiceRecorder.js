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

  const startRecording = async () => {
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
        recorder.start();
        setStatus("recording");
        setDuration(0);
        
        timerRef.current = setInterval(() => {
          //stores the interval ID so we can stop it later.
          setDuration((prev) => prev + 1); //functional state update, which avoids stale state.
        },1000)
    } catch (error) {
      console.error("Microphone access failed:", error);
    }
  };
    const stopRecording = () => {
        try {
          const recorder = mediaRecorderRef.current;
          if (!recorder || recorder.state !== "recording") return;
          recorder.stop();
          clearInterval(timerRef.current); // stops the timer but doesn't erase the stored ID.
          timerRef.current = null; // Reference Cleanup : Assigning null explicitly indicates that there is no active timer.
        } catch (error) {
          console.error("Failed to stop recording :", error);
        }
    };
};
