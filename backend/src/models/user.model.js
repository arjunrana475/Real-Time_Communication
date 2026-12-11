import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            trim: true,
            maxlength: 50,
            default: "",
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        username: {
            type: String,
            lowercase: true,
            trim: true,
            minlength: 3,
            maxlength: 30,
            match: [
                /^[a-z0-9_]+$/,
                "Username can only contain letters, numbers and underscores"
            ],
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
        //Why do we need the public ID?
//         Imagine a user changes their profile picture 100 times.

// If we only update the image URL in MongoDB without deleting the previous Cloudinary asset, all 100 images could remain stored in Cloudinary.

        bio: {
            type: String,
            maxlength: 150,
            default: "",
        },

        isProfileComplete: {
            type: Boolean,
            default: false,
        },

        lastSeen: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

userSchema.index(
    { username: 1 },
    {
        unique: true,
        partialFilterExpression: {
            username: { $type: "string" },
        },
    }
);

const User = mongoose.model("User", userSchema);

export default User;