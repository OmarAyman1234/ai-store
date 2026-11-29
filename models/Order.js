import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    products: [
        { 
            product: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Product",
                required: true
            },
            quantity: {
                type: Number,
                required: true,
                min: [1, "Quantity should be at least 1."]
            },
            // to preserve a copy of the price at purchase time as the product's price may change
            purchasePrice: {
                type: Number,
                required: true,
                min: [0, "Price cannot be negative"]
            }
        }
    ],
    total: {
        type: Number,
        required: true,
        min: [0, "Order total cannot be negative"]
    },
}, { timestamps: true });

export const Order = mongoose.model("Order", orderSchema);