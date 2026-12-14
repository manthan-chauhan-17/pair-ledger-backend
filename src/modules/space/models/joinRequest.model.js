import mongoose from "mongoose";

export const REQUEST_STATUS = Object.freeze({
    PENDING: "pending",
    APPROVED: "approved",
    DECLINED: "declined",
    CANCELLED: "cancelled"
});

const joinRequestSchema = new mongoose.Schema(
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

        status: {
            type: String,
            enum: Object.values(REQUEST_STATUS),
            default: REQUEST_STATUS.PENDING
        },

        decidedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        decidedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// Only one pending request per (space, user). Old decided ones stay as history.
joinRequestSchema.index(
    { spaceId: 1, userId: 1 },
    {
        unique: true,
        partialFilterExpression: { status: REQUEST_STATUS.PENDING }
    }
);

joinRequestSchema.index({ spaceId: 1, status: 1, createdAt: -1 });

const JoinRequest = mongoose.model("JoinRequest", joinRequestSchema);

export default JoinRequest;
