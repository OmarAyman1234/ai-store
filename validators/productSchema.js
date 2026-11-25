import { z } from 'zod';

export const querySchema = z.object({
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