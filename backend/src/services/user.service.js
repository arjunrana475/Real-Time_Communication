import User from "../models/user.model.js";
import {
    uploadImage,
    deleteImage
} from "./cloudinary.service.js";

import { validateImage } from "../utils/image.js";

export const getUserProfile = async (userId) => {

    const user = await User.findById(userId)
        .select("name email username image bio isProfileComplete lastSeen createdAt")
        .lean();//Plain JavaScript object

    if (!user) {

        const error = new Error("User not found");
        error.statusCode = 404;

        throw error;
    }

    return user;
};

export const checkUsernameAvailability = async (username) => {

    const existingUser = await User.exists({ username });

    return !existingUser;
};

export const completeUserProfile = async (
    userId,
    name,
    username,
    bio
) => {

    const user = await User.findOneAndUpdate(
        {
            _id: userId,
            isProfileComplete: { $ne: true }//$ne means not equal
        },
        {
            $set: {//It updates the specified fields without replacing the entire document.
                name,
                username,
                bio,
                isProfileComplete: true
            }
        },
        {
            new: true,//Return the updated document
            runValidators: true//Run applicable Mongoose schema validators on updated fields
        }
    );

    if (!user) {

        const exists = await User.exists({ _id: userId });

        const error = new Error(
            exists
                ? "Profile already completed"
                : "User not found"
        );

        error.statusCode = exists ? 409 : 404;

        throw error;
    }

    return user;
};

export const updateUserProfilePicture = async (userId, buffer) => {

    await validateImage(buffer);

    const user = await User.findById(userId)
        .select("+imagePublicId");

    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    const oldPublicId = user.imagePublicId;

    const result = await uploadImage(buffer);

    const updatedUser = await User.findOneAndUpdate(
        {
            _id: userId,
            $or: oldPublicId
                ? [{ imagePublicId: oldPublicId }]
                : [
                    { imagePublicId: "" },
                    { imagePublicId: null }
                ]
        },
        {
            $set: {
                image: result.secure_url,
                imagePublicId: result.public_id
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!updatedUser) {

        await deleteImage(result.public_id).catch(console.error);

        const error = new Error("Profile picture update conflict");
        error.statusCode = 409;
        throw error;
    }

    if (oldPublicId) {
        try {
            await deleteImage(oldPublicId);
        } catch (error) {
            console.error("Old image cleanup failed:", error.message);
        }
    }

    return updatedUser;
};