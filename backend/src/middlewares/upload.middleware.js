import multer from "multer";

const storage = multer.memoryStorage();
//Multer stores the uploaded file temporarily in RAM as a Node.js Buffer

const imageFilter = (req, file, cb) => {
//Multer calls this function when it encounters an uploaded file.

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.mimetype)) {
        const error = new Error("Only JPEG, PNG and WebP images are allowed");
        error.statusCode = 400;

        return cb(error);
    }

    cb(null, true);
    // The cb parameter is a callback function that tells Multer how to proceed.
    // cb(null, true) -->	Accept the file
    // cb(null, false) -->	Skip the file
};

export const upload = multer({
    storage,
    fileFilter: imageFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    }
});

const audioFilter = (req, file, cb) => {

    const allowedTypes = [
        "audio/mpeg",
        "audio/wav",
        "audio/x-wav",
        "audio/ogg",
        "audio/webm",
        "audio/mp4",
        "audio/x-m4a",
        "audio/opus"
    ];

    if (!allowedTypes.includes(file.mimetype)) {
        const error = new Error("Invalid mimeType");
        error.statusCode = 400;

        return cb(error);
    }

    cb(null, true);
};

export const audioUpload = multer({ // Receives audio from the client into RAM.
    storage,
    fileFilter: audioFilter,
    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1
    },
})