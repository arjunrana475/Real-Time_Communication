import cloudinary from "../config/cloudinary.js";

export const uploadImage = (buffer, options = {}) => {

    return new Promise((resolve, reject) => {

        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "whatsapp-clone/profile-pictures",//Organizes uploaded assets in Cloudinary, depending on folder mode
                resource_type: "image",//Treats the uploaded resource as an image
                allowed_formats: ["jpg", "png", "webp"],//Restricts accepted image formats
                ...options
            },
            (error, result) => {

                if (error) {
                    return reject(error);
                }

                resolve(result);
            }
        );

        uploadStream.on("error", reject);

        uploadStream.end(buffer);//This writes the image buffer to the stream and signals that no more data will be written.
    });
};




export const getAuthenticatedMediaUrl = (publicId, resourceType = "image") => {
    return cloudinary.url(publicId, {
        resource_type: resourceType, //	Image or video (Cloudinary also handles audio under video).
        type: "authenticated", // 	Access protected media.
        sign_url: true, // 	Generate a cryptographically signed URL.
        secure: true //	Use HTTPS.
    });
};


export const uploadAudio = (buffer) => { // Uploads audio from RAM to Cloudinary.

    return new Promise((resolve, reject) => {

        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "whatsapp-clone/messages",
                resource_type: "video",
                type: "authenticated",
                allowed_formats: ["mp3", "wav", "ogg", "webm", "mp4", "m4a", "opus"]
            },
            (error, result) => {

                if (error) {
                    return reject(error);
                }

                resolve(result);
            }
        );

        uploadStream.on("error", reject);

        uploadStream.end(buffer);
    });
};

export const deleteImage = (publicId, type = "upload") => deleteMedia(publicId, type, "image");

export const deleteMedia = async ( publicId, type = "upload", resourceType = "image") => {
    if (!publicId) return;

    return cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType,
        type,
        invalidate: true
    });
};