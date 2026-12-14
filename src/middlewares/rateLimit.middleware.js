import ApiError from "../core/errors/ApiError.js";
import errorCodes from "../core/errors/errorCodes.js";

// Small in-memory limiter (single server instance). Swap for
// express-rate-limit + Redis when running more than one instance.
export const createRateLimiter = ({
    windowMs,
    max,
    message = "Too many attempts. Please try again later."
}) => {
    const hits = new Map();

    const cleanup = setInterval(() => {
        const now = Date.now();

        for (const [key, entry] of hits) {
            if (entry.resetAt <= now) hits.delete(key);
        }
    }, windowMs);

    cleanup.unref();

    return (req, res, next) => {
        const key = req.user?.id || req.ip;
        const now = Date.now();

        let entry = hits.get(key);

        if (!entry || entry.resetAt <= now) {
            entry = { count: 0, resetAt: now + windowMs };
            hits.set(key, entry);
        }

        entry.count += 1;

        if (entry.count > max) {
            res.set(
                "Retry-After",
                String(Math.ceil((entry.resetAt - now) / 1000))
            );

            return next(
                new ApiError(
                    429,
                    message,
                    errorCodes.TOO_MANY_REQUESTS
                )
            );
        }

        next();
    };
};
