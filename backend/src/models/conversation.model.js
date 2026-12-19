import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
    {
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        name: {
            type: String,
            trim: true,
            default: "",
            maxlength: 100,
            required: function () {
                return this.type === "group";
            }
        },
        type: {
            type: String,
            enum: ["private", "group"],
           required:true, 
        },
        participants: {
            type:[{
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
                required: true
            }],
            validate: {
                validator: function (participants) {
                    if (!Array.isArray(participants)) return false;
                    if (participants.some(id => id == null)) return false;
                    const unique = new Set(participants.map(id => id.toString()));
                    if (unique.size !== participants.length) return false;
                    if (this.type === "private" && unique.size === 2) return true;
                    else if (this.type === "group" && unique.size >= 2) return true;
                    else return false;
                },
                message: "Invalid number of participants"
            }
        },
        image: {
            type: String,
            default: "",
        },
        imagePublicId: {
            type: String,
            default: "",
            select: false,
        },
        admins: {
            type: [{
                type: mongoose.Schema.Types.ObjectId,
                ref: "User"
            }],
            validate: {
                validator: function (admins) {
                    if (!Array.isArray(admins)) return false;
                    if (admins.some(id => id == null)) return false;
                    if (this.type === "private") return admins.length === 0;
                    const unique = new Set(admins.map(id => id.toString()));
                    if (unique.size !== admins.length || unique.size === 0) return false;
                    if (!Array.isArray(this.participants)) return false;
                    if (this.participants.some(id => id == null)) return false;
                    const participantIds = new Set(
                        this.participants.map(id => id.toString())
                    );
                    for (const adminId of admins) {
                        if (!participantIds.has(adminId.toString()))
                            return false;
                    }
                    return true;
                },
                message: "Invalid admins: check count, duplicates and membership"
            }
        },
        onlyAdminsCanSendMessages: {
            type: Boolean,
            default: false
        },
        latestMessage: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Message",
            default:null,
        },
        latestMessageAt: {
            type: Date,
            default:null,
        },
        privateKey: {
            type: String,
            required: function () {
                return this.type === "private";
            }
        },
    },
    {
        timestamps: true
    }
);
conversationSchema.index(
    { privateKey: 1 },
    {
        unique: true,
        partialFilterExpression: {
            type: "private"
        }
    }
);
conversationSchema.index({ participants: 1, latestMessageAt: -1, _id: -1 });


const Conversation = mongoose.model("Conversation", conversationSchema);

export default Conversation;