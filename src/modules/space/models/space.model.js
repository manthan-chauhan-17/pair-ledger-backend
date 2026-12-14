import mongoose from "mongoose";

export const SPACE_TYPES = ["couple", "roommates", "trip", "other"];

export const INVITE_STATUS = Object.freeze({
    ACTIVE: "active",
    REVOKED: "revoked"
});

const inviteSchema = new mongoose.Schema(
    {
        code: {
            type: String,
            required: true,
            uppercase: true,
            trim: true
        },

        status: {
            type: String,
            enum: Object.values(INVITE_STATUS),
            default: INVITE_STATUS.ACTIVE
        },

        expiresAt: {
            type: Date,
            required: true
        },

        generatedAt: {
            type: Date,
            default: Date.now
        }
    },
    { _id: false }
);

const spaceSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 40
        },

        type: {
            type: String,
            enum: SPACE_TYPES,
            required: true
        },

        // INR only for now. Kept as a field so more currencies need no migration.
        currency: {
            type: String,
            enum: ["INR"],
            default: "INR"
        },

        // Equal split only for now.
        splitType: {
            type: String,
            enum: ["equal"],
            default: "equal"
        },

        // "How many people" from create step 2. Informational + approval auto-off.
        estimatedMembers: {
            type: Number,
            min: 2,
            max: 100,
            default: null
        },

        requireApproval: {
            type: Boolean,
            default: true
        },

        ownerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        // One reusable code per space.
        invite: {
            type: inviteSchema,
            required: true
        },

        status: {
            type: String,
            enum: ["active", "closed"],
            default: "active"
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

spaceSchema.index({ "invite.code": 1 }, { unique: true });

const Space = mongoose.model("Space", spaceSchema);

export default Space;
