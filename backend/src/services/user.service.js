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