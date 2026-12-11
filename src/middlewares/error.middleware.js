import ApiError from "../core/errors/ApiError.js";
import errorCodes from "../core/errors/errorCodes.js";
import env from "../config/env.js";

const errorMiddleware = (err, req, res, next) => {

    let error = err;

    // MongoDB duplicate key error
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue || {})[0];

        error = new ApiError(
            409,
            `${field || "Resource"} already exists`,
            errorCodes.DUPLICATE_RESOURCE
        );
    }

    // Mongoose validation error
    else if (err.name === "ValidationError") {
        error = new ApiError(
            400,
            "Database validation failed",
            errorCodes.VALIDATION_ERROR,
            Object.values(err.errors).map((item) => ({
                field: item.path,
                message: item.message
            }))
        );
    }

    // Invalid MongoDB ObjectId
    else if (err.name === "CastError") {
        error = new ApiError(
            400,
            "Invalid resource identifier",
            errorCodes.BAD_REQUEST
        );
    }

    // Unknown errors
    else if (!(err instanceof ApiError)) {
        error = new ApiError(
            500,
            "Internal server error",
            errorCodes.INTERNAL_SERVER_ERROR
        );
    }

    const response = {
        success: false,
        statusCode: error.statusCode,
        message: error.message,
        errorCode: error.errorCode,
        errors: error.errors || []
    };

    // Show stack trace only in development
    if (env.NODE_ENV === "development") {
        response.stack = error.stack;
    }

    console.error({
        method: req.method,
        url: req.originalUrl,
        error: err.message
    });

    return res.status(error.statusCode).json(response);
};

export default errorMiddleware;