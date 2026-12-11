import User from "../models/user.model.js";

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

export const updateUserProfile = async (userId, updates) => {

    const user = await User.findOneAndUpdate(
        {
            _id: userId,
            isProfileComplete: true
        },
        {
            $set: updates//This is because we don't know in advance which fields the user wants to modify.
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
                ? "Complete your profile first"
                : "User not found"
        );

        error.statusCode = exists ? 409 : 404;

        throw error;
    }

    return user;
};