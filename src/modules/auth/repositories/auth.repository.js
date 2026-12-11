// Repository rule: No password hashing, JWT generation, or authentication business rules here.Only data access.

import User from "../models/user.model.js";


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