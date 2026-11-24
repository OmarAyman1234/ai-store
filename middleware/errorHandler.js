import { AppError } from "../utils/AppError.js";
import { logger } from "../utils/logger.js";

export function notFoundHandler(req, res, next) {
    next(new AppError(`Route ${req.method} ${req.originalUrl} not found`, 404));
}

function toAppError(err) {
    if (err instanceof AppError) return err;

    if (err.name === "ValidationError") // Mongoose rules (minlength, enum, a validator)
        return new AppError(Object.values(err.errors).map((e) => e.message).join(", "), 400);

    if (err.code === 11000) // duplicate value in a unique field
        return new AppError(`${Object.keys(err.keyValue)[0]} already exists`, 409);

    if (err.name === "TokenExpiredError")
        return new AppError("You need to login again!", 401);

    if (err.name === "JsonWebTokenError")
        return new AppError("Unauthorized!", 401);

    return null;
}

export function errorHandler(err, req, res, next) {
    const appError = toAppError(err);

    if (appError) {
        logger.warn({ status: appError.statusCode }, appError.message);
        return res.status(appError.statusCode).json({ error: appError.message });
    }

    logger.error({ err }, "Unhandled error");
    res.status(500).json({ error: "Something went wrong" });
}