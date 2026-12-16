import mongoose from "mongoose";
import dotenv from "dotenv";
import Conversation from "./src/models/conversation.model.js";
import connectDB from "./src/config/db.js";

dotenv.config();

try {
    await connectDB();

    await Conversation.init();

    console.log(await Conversation.listIndexes());
} catch (error) {
    console.error(error);
} finally {
    await mongoose.disconnect();
}