import {
    verifyAccessToken
} from "../infrastructure/security/jwt.services.js";

import ApiError from "../core/errors/ApiError.js";
import errorCodes from "../core/errors/errorCodes.js";

export const authenticate = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new ApiError(
                401,
                "Authentication token is required",
                errorCodes.UNAUTHORIZED
            );
        }

        const token = authHeader.split(" ")[1];

        const decoded = verifyAccessToken(token);

        req.user = {
            id: decoded.sub,
            role: decoded.role
        };

        next();

    } catch (error) {

        if (error instanceof ApiError) {
            return next(error);
        }

        if (error.name === "TokenExpiredError") {
            return next(
                new ApiError(
                    401,
                    "Access token has expired",
                    errorCodes.TOKEN_EXPIRED
                )
            );
        }

        if (error.name === "JsonWebTokenError") {
            return next(
                new ApiError(
                    401,
                    "Invalid access token",
                    errorCodes.TOKEN_INVALID
                )
            );
        }

        next(error);
    }
};