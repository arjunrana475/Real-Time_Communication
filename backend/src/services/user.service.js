import User from "../models/user.model.js";
import {
    uploadImage,
    deleteImage
} from "./cloudinary.service.js";

import { validateImage } from "../utils/image.js";
import { escapeRegex } from "../utils/regex.js";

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
        // If we know that the MongoDB update failed without being applied, we should reverse the successful Cloudinary operation by deleting the newly uploaded image.
        //    This introduces an important distributed system concept called a compensating transaction.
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

export const searchUsers = async (userId, query, page, limit) => {
    const safeQuery = escapeRegex(query);

    const users = await User.find({
        _id: { $ne: userId },
        isProfileComplete: true,
        $or: [
            { name: { $regex: safeQuery, $options: "i" } },
            { username: { $regex: safeQuery, $options: "i" } }
        ]
    })
        .select("_id name username image bio") // prevents exposure of private information, such as email addresses.
        .sort({ _id: 1 }) // ensures deterministic ordering for pagination.
        .skip((page - 1) * limit)
        .limit(limit + 1)
        .lean(); // avoids unnecessary Mongoose document creation because we only need to read and return data.
    
    const hasMore = users.length > limit;

    if (hasMore) {
        users.pop();
    }

    return {
        users,
        pagination: {
            page,
            limit,
            hasMore
        }
    };
};
export const updateUserProfile = async (userId, updates) => {

    const user = await User.findOneAndUpdate(
        {
            _id: userId,
            isProfileComplete: true
        },
        {
            $set: updates
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!user) {
        const exists = await User.exists({ _id: userId });

        const error = new Error(
            exists
                ? "Profile is not completed"
                : "User not found"
        );

        error.statusCode = exists ? 409 : 404;

        throw error;
    }

    return user;
};