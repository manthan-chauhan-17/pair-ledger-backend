import * as authService from "../services/auth.service.js";

import ApiResponse from "../../../core/utils/ApiResponse.js";
import appConstant from "../../../core/constants/appConstants.js";


// REGISTER
export const register = async (req, res, next) => {
    try {
        const result = await authService.registerUser(req.body);

        return res
            .status(appConstant.HTTP_STATUS.CREATED)
            .json(
                new ApiResponse(
                    201,
                    "User registered successfully",
                    result
                )
            );

    } catch (error) {
        next(error);
    }
};


// LOGIN
export const login = async (req, res, next) => {
    try {
        const result = await authService.loginUser(req.body);

        return res
            .status(appConstant.HTTP_STATUS.OK)
            .json(
                new ApiResponse(
                    200,
                    "Login successful",
                    result
                )
            );

    } catch (error) {
        next(error);
    }
};


// GET CURRENT USER
export const getMe = async (req, res, next) => {
    try {
        const user = await authService.getCurrentUser(
            req.user.id
        );

        return res
            .status(appConstant.HTTP_STATUS.OK)
            .json(
                new ApiResponse(
                    200,
                    "User profile fetched successfully",
                    user
                )
            );

    } catch (error) {
        next(error);
    }
};


// REFRESH
export const refresh = async (req, res, next) => {
    try {
        const result = await authService.refreshSession(
            req.body.refreshToken
        );

        return res
            .status(appConstant.HTTP_STATUS.OK)
            .json(new ApiResponse(200, "Token refreshed successfully", result));

    } catch (error) {
        next(error);
    }
};

// LOGOUT
export const logout = async (req, res, next) => {
    try {
        await authService.logoutUser(req.body.refreshToken);

        return res
            .status(appConstant.HTTP_STATUS.OK)
            .json(new ApiResponse(200, "Logout successful", null));

    } catch (error) {
        next(error);
    }
};