// Repository rule: data access only. No business rules here.

import Space from "../models/space.model.js";
import Membership, { MEMBER_STATUS } from "../models/membership.model.js";
import JoinRequest, { REQUEST_STATUS } from "../models/joinRequest.model.js";

// ---------- Space ----------

export const createSpace = async (data) => {
    return await Space.create(data);
};

export const findSpaceById = async (spaceId) => {
    return await Space.findById(spaceId);
};

export const findSpaceByInviteCode = async (code) => {
    return await Space.findOne({ "invite.code": code });
};

export const inviteCodeExists = async (code) => {
    return await Space.exists({ "invite.code": code });
};

export const updateSpace = async (spaceId, updateData) => {
    return await Space.findByIdAndUpdate(spaceId, updateData, {
        new: true,
        runValidators: true
    });
};

export const deleteSpace = async (spaceId) => {
    return await Space.findByIdAndDelete(spaceId);
};

// ---------- Membership ----------

export const findActiveMembership = async (spaceId, userId) => {
    return await Membership.findOne({
        spaceId,
        userId,
        status: MEMBER_STATUS.ACTIVE
    });
};

export const findAnyMembership = async (spaceId, userId) => {
    return await Membership.findOne({ spaceId, userId });
};

// Idempotent: safe if the same user is added twice (retry / double tap).
export const upsertActiveMembership = async (spaceId, userId, role) => {
    return await Membership.findOneAndUpdate(
        { spaceId, userId },
        {
            $set: { status: MEMBER_STATUS.ACTIVE, role },
            $setOnInsert: { joinedAt: new Date() }
        },
        { new: true, upsert: true }
    );
};

export const createMembership = async (data) => {
    return await Membership.create(data);
};

export const findActiveMembersBySpace = async (spaceId) => {
    return await Membership.find({
        spaceId,
        status: MEMBER_STATUS.ACTIVE
    })
        .sort({ joinedAt: 1 })
        .populate("userId", "name");
};

export const countActiveMembers = async (spaceId) => {
    return await Membership.countDocuments({
        spaceId,
        status: MEMBER_STATUS.ACTIVE
    });
};

export const findActiveMembershipsByUser = async (userId) => {
    return await Membership.find({
        userId,
        status: MEMBER_STATUS.ACTIVE
    })
        .sort({ joinedAt: -1 })
        .populate("spaceId");
};

// ---------- Join requests ----------

export const createJoinRequest = async (data) => {
    return await JoinRequest.create(data);
};

export const findPendingRequest = async (spaceId, userId) => {
    return await JoinRequest.findOne({
        spaceId,
        userId,
        status: REQUEST_STATUS.PENDING
    });
};

export const findRequestById = async (requestId) => {
    return await JoinRequest.findById(requestId);
};

export const findPendingRequestsBySpace = async (spaceId) => {
    return await JoinRequest.find({
        spaceId,
        status: REQUEST_STATUS.PENDING
    })
        .sort({ createdAt: -1 })
        .populate("userId", "name");
};

export const countPendingRequests = async (spaceId) => {
    return await JoinRequest.countDocuments({
        spaceId,
        status: REQUEST_STATUS.PENDING
    });
};

export const findPendingRequestsByUser = async (userId) => {
    return await JoinRequest.find({
        userId,
        status: REQUEST_STATUS.PENDING
    })
        .sort({ createdAt: -1 })
        .populate("spaceId", "name type");
};

// Atomic pending -> newStatus. Returns null if it was already decided,
// so two quick taps (or two devices) can never resolve a request twice.
export const resolvePendingRequest = async (
    filter,
    newStatus,
    decidedBy = null
) => {
    return await JoinRequest.findOneAndUpdate(
        { ...filter, status: REQUEST_STATUS.PENDING },
        {
            $set: {
                status: newStatus,
                decidedBy,
                decidedAt: new Date()
            }
        },
        { new: true }
    );
};
