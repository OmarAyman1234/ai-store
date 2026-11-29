import { z } from 'zod';
import mongoose from "mongoose";

export const getProductsQuery = z.object({
    query: z.object({
        page: z.coerce.number()
            .int("Must be a whole number")
            .min(1, "Number must be at least one")
            .max(100, "Value is too high!")
            .default(1),

        limit: z.coerce.number()
            .int("Must be a whole number")
            .min(1, "Number must be at least one")
            .max(50, "Value is too high!")
            .default(10)
    }).strict()
})

export const getSingleProductParams = z.object({
    params: z.object({
        id: z.string().refine(
                (val) => mongoose.Types.ObjectId.isValid(val),
                { message: "Invalid ID format" }
            ),
    }).strict()
})

export const searchProductsQuery = z.object({
    query: z.object({
        q: z.string("Please provide a search term.")
            .trim().min(1, "Search query cannot be empty."),

        page: z.coerce.number()
            .int("Must be a whole number")
            .min(1, "Number must be at least one")
            .max(100, "Value is too high!")
            .default(1),

        limit: z.coerce.number()
            .int("Must be a whole number")
            .min(1, "Number must be at least one")
            .max(50, "Value is too high!")
            .default(10)
    }).strict()
})