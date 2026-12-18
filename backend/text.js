import mongoose from "mongoose";
import dotenv from "dotenv";
import connectDB from "./src/config/db.js";
import { getUserConversations } from "./src/services/conversation.service.js";

dotenv.config();

try {
    await connectDB();

    const userId = "6b1851934e850ab5a2661960";

    const conversations = await getUserConversations(userId);

    console.log(JSON.stringify(conversations, null, 2));

} catch (error) {
    console.error(error);
} finally {
    await mongoose.disconnect();
}