import { fileTypeFromBuffer } from "file-type";
import { parseBuffer } from "music-metadata";

export const validateAudio = async (buffer) => {

    let audioType;

    try {
        audioType = await fileTypeFromBuffer(buffer);
    } catch {
        const error = new Error("Invalid audio file");
        error.statusCode = 400;
        throw error;
    }

    const allowedTypes = [  "audio/mpeg", "audio/wav",  "audio/ogg",  "audio/webm",  "audio/mp4", "video/webm", "video/mp4",  "audio/opus", ];

    if (!audioType || !allowedTypes.includes(audioType.mime)) {
        const error = new Error("Invalid audio type");
        error.statusCode = 400;
        throw error;
    }
    
    //parseBuffer() is an asynchronous function provided by the music-metadata library. It reads audio metadata directly from a Buffer without saving the file to disk.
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

    const duration = metadata.format.duration; 

    if (!Number.isFinite(duration) || duration <= 0) {
        const error = new Error("Invalid audio duration");
        error.statusCode = 400;
        throw error;
    }

    return {
        mimeType: audioType.mime,
        duration
    };
};