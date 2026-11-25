import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        unique: true,
        required: true,
        trim: true,
        minLength: [2, "Category must be at least 2 characters."],
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
})

export const Category = mongoose.model("Category", categorySchema);