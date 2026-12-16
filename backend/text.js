import mongoose from "mongoose";
import dotenv from "dotenv";
import connectDB from "./src/config/db.js";
import Conversation from "./src/models/conversation.model.js";
import User from "./src/models/user.model.js";
import { createPrivateConversation } from "./src/services/conversation.service.js";

dotenv.config();

try {
    await connectDB();
    const users = await User.find({
        isProfileComplete: true
    }).sort({ _id: 1 }).limit(3);

    if (users.length < 3) {
        throw new Error("Three users are required");
    }

    const userId = users[0]._id;
    const receiverId = users[2]._id;

    const privateKey = [userId, receiverId]
        .map(id => id.toString())
        .sort()
        .join(":");
    
    const beforeCount = await Conversation.countDocuments({
        type: "private",
        privateKey
    });

    console.log("Before creation:", beforeCount);

    if (beforeCount !== 0) {
        throw new Error("Select a fresh pair of users");
    }

    const results = await Promise.all([
        createPrivateConversation(userId, receiverId),
        createPrivateConversation(receiverId, userId),
        createPrivateConversation(userId, receiverId),
        createPrivateConversation(receiverId, userId),
        createPrivateConversation(userId, receiverId)
    ]);

    console.log("Conversation IDs:");

    results.forEach(conversation => {
        console.log(conversation._id.toString());
    });

    const count = await Conversation.countDocuments({
        type: "private",
        privateKey
    });

    console.log("Total conversations:", count);

} catch (error) {
    console.log("Status:", error.statusCode);
    console.log("Message:", error.message);
} finally {
    await mongoose.disconnect();
}