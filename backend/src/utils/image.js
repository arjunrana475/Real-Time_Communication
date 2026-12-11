import { fileTypeFromBuffer } from "file-type";

export const validateImage = async (buffer) => {

    const fileType = await fileTypeFromBuffer(buffer);

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!fileType || !allowedTypes.includes(fileType.mime)) {

        const error = new Error("Invalid image content");

        error.statusCode = 400;

        throw error;
    }

    return fileType;
};