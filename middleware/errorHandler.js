import { AppError } from "../utils/AppError.js";
import { logger } from "../utils/logger.js";

export function notFoundHandler(req, res, next) {
    next(new AppError(`Route ${req.method} ${req.originalUrl} not found`, 400));
}

export function errorHandler(err, req, res, next) {
    if(err instanceof AppError) {
        logger.warn({ status: err.statusCode }, err.message);
        return res.status(err.statusCode).json({ error: err.message });
    }

    logger.error({ err }, "Unhandled Error");
    res.status(500).json({ error: "Something went wrong" });
}