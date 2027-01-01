import { fileTypeFromBuffer } from "file-type";
import { parseBuffer } from "music-metadata";
import ffprobe from "ffprobe-static";
import { spawn } from "node:child_process";

//  ffprobe.path — Absolute path to the FFprobe executable.
// spawn() — Node.js function that launches an external program as a child process.

const inspectAudio = (buffer) => {

    return new Promise((resolve, reject) => {

        const process = spawn(ffprobe.path, [
            "-v", "error", // Display only errors
            "-show_streams", // Extract audio and video stream information
            "-of", "json", // Return output in JSON format
            "-i", "pipe:0" // Read input from standard input (stdin).// Using pipe:0, we can pass our audio Buffer directly to FFprobe without creating a temporary file.
        ], {
            timeout: 10000  // If FFprobe runs longer than 10 seconds, Node.js sends a termination signal. This prevents a stuck inspection from running indefinitely under normal conditions.
            }
        );  

        //         Stream  -->	Purpose
        //         stdin   -->	Send our audio Buffer to FFprobe.
        //         stdout  -->  Receive the extracted metadata.
        //         stderr  -->	Receive error messages.

        let output = "";
        let errorOutput = "";

//         - .on("data", callback) registers an event listener.
//         - FFprobe may send its output in multiple chunks.
//         - We accumulate those chunks into strings.
//         - output stores the JSON response.
//         - errorOutput stores diagnostic messages.

        process.stdout.on("data", (chunk) => {
            output += chunk.toString();
        });

        process.stderr.on("data", (chunk) => { 
            errorOutput += chunk.toString();
        });

        process.on("close", (code) => { //close --> An event emitted when the child process terminates and its communication streams have closed.
            if (code !== 0)   return reject(new Error(errorOutput || "FFprobe failed"));
            try {
                resolve(JSON.parse(output));//Converts the collected JSON string into a JavaScript object.
            } catch {
                reject(new Error("Invalid FFprobe output"));
            }
        });

        process.on("error", (error) => { //handles failures such as FFprobe not launching.
            reject(error);
        });

        process.stdin.on("error", (error) => { //handles failures while sending the Buffer.
            process.kill();
            reject(error);
        });

        process.stdin.end(buffer); // sends the audio data and signals that no more input is coming.
    });
};

export const validateAudio = async (buffer) => {

    let audioType;

    try {
        audioType = await fileTypeFromBuffer(buffer);
    } catch {
        const error = new Error("Invalid audio file");
        error.statusCode = 400;
        throw error;
    }

    const allowedTypes = [
      "audio/mpeg",
      "audio/wav",
      "audio/ogg",
      "audio/webm",
      "audio/mp4",
      "video/webm",
      "video/mp4",
      "audio/opus",
      "audio/x-m4a",
      "audio/x-wav",
    ];

    if (!audioType || !allowedTypes.includes(audioType.mime)) {
        const error = new Error("Invalid audio type");
        error.statusCode = 400;
        throw error;
    }

    let result;

    try {
        result = await inspectAudio(buffer);
    } catch {
        const error = new Error("Failed to inspect audio file");
        error.statusCode = 400;
        throw error;
    }

    const streams = result.streams || [];

    const hasAudio = streams.some(
        stream => stream.codec_type === "audio"
    );

    const hasVideo = streams.some(
        stream => stream.codec_type === "video" &&
            stream.disposition?.attached_pic !== 1
    );

    if (!hasAudio || hasVideo) {
        const error = new Error("Only audio files are allowed");
        error.statusCode = 400;
        throw error;
    }
    
    // parseBuffer() is an asynchronous function provided by the music-metadata library. It reads audio metadata directly from a Buffer without saving the file to disk.
    // Syntax --> parseBuffer(buffer, fileInfo, options)
    //     buffer	:  Actual binary data received through Multer.
    //     fileInfo	:  Information about the file, such as MIME type and size.
    //     options	: Controls how metadata is extracted ( duration, codec, bitrate and sample rate)

    let metadata;

    try {
        metadata = await parseBuffer(
            buffer,
            { mimeType: audioType.mime },
            { duration: true } // requests duration calculation even when it requires additional parsing.
        );
    } catch {
        const error = new Error("Invalid or corrupted audio");
        error.statusCode = 400;
        throw error;
    }
    
    // returned Object --> 
    // {
    //     format: {
    //         container: "MPEG", // File container format
    //         codec: "MPEG 1 Layer 3", // Audio encoding algorithm
    //         duration: 125.5,  // Playback length in seconds
    //         bitrate: 128000,  // Bits processed per second
    //         sampleRate: 44100,  // Audio samples per second
    //         numberOfChannels: 2  // Mono (1), stereo (2), etc.
    //     },
    //     common: {
    //         title: "Song Name",
    //         artist: "Artist Name"
    //     }
    // }

    const parsedDuration = metadata.format.duration;

    const duration =
      Number.isFinite(parsedDuration) && parsedDuration > 0
        ? parsedDuration
        : null;

   const mimeTypeMap = {
     "video/webm": "audio/webm",
     "video/mp4": "audio/mp4",
     "audio/x-m4a": "audio/mp4",
     "audio/x-wav": "audio/wav",
   };

   return {
     mimeType: mimeTypeMap[audioType.mime] || audioType.mime,
     duration,
   };
};