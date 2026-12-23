import mongoose from "mongoose";

const mediaSchema = new mongoose.Schema({
    publicId: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true, min: 1 },
    duration: { type: Number, min: 0 }
}, { _id: false });//Prevents unnecessary IDs for embedded media objects.

const messageSchema = new mongoose.Schema({
    conversationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Conversation",
        required: true
    },
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    type: {
        type: String,
        enum: ["text", "image", "audio"],
        default: "text",
        required: true
    },
    content: {
        type: String,
        trim: true,
        maxlength: 5000,
        default: "",
        required: function () {
            return this.type === "text";
        }
    },
    media: {
        type: mediaSchema,
        default: undefined,
        required: function () {
            return this.type !== "text";
        }
    },
    viewOnce: {
        type: Boolean,
        default: false,
        validate: {
            validator: function (value) {
                return !value || this.type === "image";
            },
            message: "View once is only supported for images"
        }
    },
    viewedBy: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],
    replyTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Message",
        default: null
    },
    isEdited: {
        type: Boolean,
        default: false
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

messageSchema.index({
    conversationId: 1,
    createdAt: -1,
    _id: -1
});

export default mongoose.model("Message", messageSchema);