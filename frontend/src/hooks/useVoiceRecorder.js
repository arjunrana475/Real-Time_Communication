import { useState, useRef, useEffect } from "react";

export const useVoiceRecorder = () => {
  const [status, setStatus] = useState("idle"); // state-machine-based design
  const [audioFile, setAudioFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(""); // Temporary browser URL used to play the recording before sending.\

  const streamRef = useRef(null);

  const recorder = new MediaRecorder(stream); // MediaRecorder is a built-in browser Web API, accessible through JavaScript.
  // MediaRecorder provides recorded audio through an event called dataavailable.Each piece of recorded audio is called a chunk. These chunks are Blob objects containing binary audio data.
  const mediaRecorderRef = useRef(null);

  const chunksRef = useRef([]);
  const timerRef = useRef(null); //This ref will store the interval ID,so we can stop the timer using clearInterval().

  timerRef.current = setInterval(() => {
    setDuration((prev) => prev + 1); // timerRef.current stores the interval ID.
  }, 1000); // setDuration() updates the displayed duration every second.
};
