// Repository rule: No password hashing, JWT generation, or authentication business rules here.Only data access.

import User from "../models/user.model.js";
import RefreshToken from "../models/refreshToken.model.js";


export const findByEmail = async (email) => {
    return await User.findOne({ email }).select("+password");
    //     .select("+password").
    // Our schema hides the password by default. We explicitly request it only when checking login credentials.
};

export const findById = async (userId) => {
    return await User.findById(userId);
};

export const create = async (userData) => {
    return await User.create(userData);
};

export const findByIdAndUpdate = async (userId, updateData) => {
    return await User.findByIdAndUpdate(
        userId,
        updateData,
        {
            new: true,
            runValidators: true
        }
    );
};

export const createRefreshToken = async (data) => {
    return await RefreshToken.create(data);
};

export const findRefreshTokenByHash = async (tokenHash) => {
    return await RefreshToken.findOne({ tokenHash });
};

// Atomic: only revokes if still active + not expired
export const revokeActiveRefreshToken = async (tokenHash) => {
    return await RefreshToken.findOneAndUpdate(
        {
            tokenHash,
            revokedAt: null,
            expiresAt: { $gt: new Date() }
        },
        { revokedAt: new Date() },
        { new: false }
    );
};

export const revokeAllUserRefreshTokens = async (userId) => {
    return await RefreshToken.updateMany(
        { user: userId, revokedAt: null },
        { revokedAt: new Date() }
    );
};