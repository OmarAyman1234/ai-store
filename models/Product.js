import mongoose from 'mongoose';
import { normalizeText } from '../utils/normalizeText.js';

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minLength: [2, "Product name must be at least 2 characters."]
    },
    price: {
        type: Number,
        required: true,
        min: [0, "Price can't be negative"]
    },
    image: { type: String, default: null },
    description: String,
    category: {
        type: mongoose.SchemaTypes.ObjectId,
        ref: "Category",
        default: null // uncategorized
    },
    keywords: {
        type: [{ type: String, trim: true, lowercase: true, set: normalizeText }],
        default: [],
        validate: {
            validator: (arr) => arr.every((k) => k.length > 0),
            message: "Keywords can't be empty."
        }
    },
    stockCount: {
        type: Number,
        default: 0,
        min: [0, "Stock count can't be negative!"],
        validate: { 
            validator: Number.isInteger, 
            message: "Stock count must be a whole number." 
        }
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
})

productSchema.index(
    {
        name: "text",
        description: "text",
        keywords: "text"
    }, {
        weights: {
            keywords: 3,
            name: 2,
            description: 1
        }
    }
)

productSchema.index({ category: 1 });

export const Product = mongoose.model("Product", productSchema);