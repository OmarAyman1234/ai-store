import { z } from 'zod';
import mongoose from 'mongoose'

export const createOrderSchema = z.object({
    body: z.object({
        products: z.array(
            z.object({
                product: z.string().refine(
                    (val) => mongoose.Types.ObjectId.isValid(val),
                    { message: "Invalid ID format for product"}
                ),
                quantity: z.coerce.number("Quantity must be a number")
                    .int("Quantity must be a whole number")
                    .min(1, "Quantity should be at least one.")
            }).strict()
        ).min(1, "Order must contain at least one product")
    }).strict()
})

export const getSingleOrderSchema = z.object({
    params: z.object({
        orderId: z.string().refine(
            (val) => mongoose.Types.ObjectId.isValid(val),
            { message: "Invalid ID format for order id"}
        ),
    })
})