import { AppError } from "../utils/AppError.js";

export const validateSchema = (schema) => {
    return (req, res, next) => {
        const result = schema.safeParse({
            body: req.body,
            params: req.params,
            query: req.query
        });

        if(!result.success) {
            return next(new AppError(result.error.issues[0].message, 400));
        }

        req.validated = result.data;
        next();
    }
}