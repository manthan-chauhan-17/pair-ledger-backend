import mongoose from "mongoose";

export const MEMBER_ROLES = Object.freeze({
    OWNER: "owner",
    MEMBER: "member"
});

export const MEMBER_STATUS = Object.freeze({
    ACTIVE: "active",
    LEFT: "left"
});

const membershipSchema = new mongoose.Schema(
    {
        spaceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Space",
            required: true
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        role: {
            type: String,
            enum: Object.values(MEMBER_ROLES),
            default: MEMBER_ROLES.MEMBER
        },

        status: {
            type: String,
            enum: Object.values(MEMBER_STATUS),
            default: MEMBER_STATUS.ACTIVE
        },

        joinedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// One membership row per (space, user). Blocks duplicate joins under concurrency.
membershipSchema.index({ spaceId: 1, userId: 1 }, { unique: true });

const Membership = mongoose.model("Membership", membershipSchema);

export default Membership;
