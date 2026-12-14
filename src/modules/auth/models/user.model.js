import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 50
        },

        email: {
            type: String,
            required: true,
            unique: true, // unique: Creates a unique database index; it is not a substitute for application-level duplicate checking.
            lowercase: true,
            trim: true,
            index: true
        },

        password: {
            type: String,
            required: true,
            select: false // - select: false: Excludes password hashes from normal queries.
        },

        role: {
            type: String,
            enum: ["user", "admin"],
            default: "user"
        },

        // - isActive: Allows you to disable an account without deleting it.
        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true, // - timestamps: Automatically maintains createdAt and updatedAt.
        versionKey: false
    }
);

const User = mongoose.model("User", userSchema);

export default User;