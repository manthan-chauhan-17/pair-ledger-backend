import ApiError from "../core/errors/ApiError.js";
import errorCodes from "../core/errors/errorCodes.js";

const notFoundMiddleware = (req, res, next) => {

    next(
        new ApiError(
            404,
            `Route not found: ${req.method} ${req.originalUrl}`,
            errorCodes.RESOURCE_NOT_FOUND
        )
    );
};

export default notFoundMiddleware;