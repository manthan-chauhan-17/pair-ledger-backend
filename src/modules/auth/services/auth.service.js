import * as authRepository from "../repositories/auth.repository.js";

import {
    hashPassword,
    comparePassword
} from "../../../infrastructure/security/password.service.js";

// import {
//     generateAccessToken
// } from "../../../infrastructure/security/jwt.service.js";
import {
    generateAccessToken
} from '../../../infrastructure/security/jwt.services.js';

import ApiError from "../../../core/errors/ApiError.js";
import errorCodes from "../../../core/errors/errorCodes.js";

import {
    userResponseDTO,
    authResponseDTO
} from "../dtos/auth.dtos.js";


// REGISTER
export const registerUser = async (userData) => {

    const existingUser = await authRepository.findByEmail(
        userData.email
    );

    if (existingUser) {
        throw new ApiError(
            409,
            "Email already registered",
            errorCodes.USER_ALREADY_EXISTS
        );
    }

    const hashedPassword = await hashPassword(userData.password);

    const user = await authRepository.create({
        name: userData.name,
        email: userData.email,
        password: hashedPassword
    });

    const accessToken = generateAccessToken({
        sub: user._id.toString(),
        role: user.role
    });

    return authResponseDTO(user, accessToken);
};


// LOGIN
export const loginUser = async ({ email, password }) => {

    const user = await authRepository.findByEmail(email);

    if (!user) {
        throw new ApiError(
            401,
            "Invalid email or password",
            errorCodes.INVALID_CREDENTIALS
        );
    }

    if (!user.isActive) {
        throw new ApiError(
            403,
            "Your account is inactive",
            errorCodes.FORBIDDEN
        );
    }

    const isPasswordValid = await comparePassword(
        password,
        user.password
    );

    if (!isPasswordValid) {
        throw new ApiError(
            401,
            "Invalid email or password",
            errorCodes.INVALID_CREDENTIALS
        );
    }

    const accessToken = generateAccessToken({
        sub: user._id.toString(),
        role: user.role
    });

    return authResponseDTO(user, accessToken);
};


// GET CURRENT USER
export const getCurrentUser = async (userId) => {

    const user = await authRepository.findById(userId);

    if (!user) {
        throw new ApiError(
            404,
            "User not found",
            errorCodes.USER_NOT_FOUND
        );
    }

    return userResponseDTO(user);
};