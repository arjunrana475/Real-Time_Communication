import cloudinary from "../config/cloudinary.js";

export const uploadImage = (buffer) => {

    return new Promise((resolve, reject) => {

        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "whatsapp-clone/profile-pictures",//Organizes uploaded assets in Cloudinary, depending on folder mode
                resource_type: "image",//Treats the uploaded resource as an image
                allowed_formats: ["jpg", "png", "webp"]//Restricts accepted image formats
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

export const deleteImage = async (publicId) => {

    if (!publicId) {
        return;
    }

    return await cloudinary.uploader.destroy(publicId, {
        resource_type: "image",
        invalidate: true
    });
//     Cloudinary delivers images through a CDN.

// Even after deleting an image from Cloudinary storage, cached copies may remain on CDN servers temporarily.

//         invalidate: true --> requests invalidation of those cached copies.It is not necessarily instantaneous.
    
};