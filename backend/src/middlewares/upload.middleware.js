import multer from "multer";

const storage = multer.memoryStorage();
//Multer stores the uploaded file temporarily in RAM as a Node.js Buffer

const fileFilter = (req, file, cb) => {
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
    // cb(null, true) -->	Accept the file
    // cb(null, false) -->	Skip the file
};

export const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    }
});