import mongoose from "mongoose";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { AppError } from "../utils/AppError.js";

export const createOrderSvc = async (userId, items) => {
    const session = await mongoose.startSession();
    try {
        let order;
        await session.withTransaction(async () => {
            let total = 0;
            let products = [];

            for (const item of items) {
                const product = await Product.findOneAndUpdate(
                    { _id: item.product, isDeleted: { $ne: true }, stockCount: { $gte: item.quantity } },
                    { $inc: { stockCount: -item.quantity } },
                    { session, returnDocument: 'after' }
                )

                if(!product) {
                    const existing = await Product.findOne(
                        { _id: item.product, isDeleted: { $ne: true } },
                        "name stockCount"
                    ).session(session);

                    if (!existing)
                        throw new AppError(`Product ${item.product} not found`, 404);

                    throw new AppError(
                        `Not enough stock for ${existing.name}. Only ${existing.stockCount} left`,
                        409
                    );
                }

                products.push({
                    product: product._id,
                    quantity: item.quantity,
                    purchasePrice: product.price
                });

                total += product.price * item.quantity;
            }

            order = new Order(
                { user: userId, products, total }
            )
            await order.save({ session })
            await order.populate("products.product", "name");
        });
        return order
    } finally {
        await session.endSession();
    }
}

export const getUserOrdersSvc = async (userId) => {
    const orders = await Order.find({ user: userId })
        .sort({ createdAt: -1 })
        .populate("products.product", "name");

    return orders;
}

export const getSingleOrderSvc = async (orderId, userId) => {
    const order = await Order.findOne({ _id: orderId, user: userId })
        .populate("products.product", "name");

    if(!order) {
        throw new AppError("Order not found", 404);
    }
    return order;
}