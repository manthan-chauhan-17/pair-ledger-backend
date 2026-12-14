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
import crypto from "crypto";
import env from "../../../config/env.js";


const hashToken = (token) =>
    crypto.createHash("sha256").update(token).digest("hex");

const issueTokens = async (user) => {
    const accessToken = generateAccessToken({
        sub: user._id.toString(),
        role: user.role
    });

    const refreshToken = crypto.randomBytes(64).toString("hex");

    await authRepository.createRefreshToken({
        user: user._id,
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(
            Date.now() + env.REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000
        )
    });

    return { accessToken, refreshToken };
};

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

    // const accessToken = generateAccessToken({
    //     sub: user._id.toString(),
    //     role: user.role
    // });
    const { accessToken, refreshToken } = await issueTokens(user);

    return authResponseDTO(user, accessToken, refreshToken);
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

    const { accessToken, refreshToken } = await issueTokens(user);

    return authResponseDTO(user, accessToken, refreshToken);
};

// REFRESH
export const refreshSession = async (refreshToken) => {
    const tokenHash = hashToken(refreshToken);

    const oldToken = await authRepository.revokeActiveRefreshToken(tokenHash);

    if (!oldToken) {
        // Reuse detection: token existed but was already revoked -> possible theft
        const existing = await authRepository.findRefreshTokenByHash(tokenHash);
        if (existing && existing.revokedAt) {
            await authRepository.revokeAllUserRefreshTokens(existing.user);
        }

        throw new ApiError(
            401,
            "Invalid or expired refresh token",
            errorCodes.TOKEN_INVALID
        );
    }

    const user = await authRepository.findById(oldToken.user);

    if (!user || !user.isActive) {
        throw new ApiError(
            401,
            "Invalid or expired refresh token",
            errorCodes.TOKEN_INVALID
        );
    }

    const tokens = await issueTokens(user);

    return authResponseDTO(user, tokens.accessToken, tokens.refreshToken);
};

// LOGOUT
export const logoutUser = async (refreshToken) => {
    if (refreshToken) {
        await authRepository.revokeActiveRefreshToken(hashToken(refreshToken));
    }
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