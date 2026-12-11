import ApiError from "../core/errors/ApiError.js";
import errorCodes from "../core/errors/errorCodes.js";

export const validate = (schema, property = "body") => {
    return (req, res, next) => {

        const { error, value } = schema.validate(
            req[property],
            {
                abortEarly: false,
                stripUnknown: true,
                convert: true
            }
        );

        if (error) {

            const errors = error.details.map((detail) => ({
                field: detail.path.join("."),
                message: detail.message
            }));

            return next(
                new ApiError(
                    400,
                    "Request validation failed",
                    errorCodes.VALIDATION_ERROR,
                    errors
                )
            );
        }

        req[property] = value;

        next();
    };
};