import { Category } from "../models/Category.js";

export const listCategories = async () => {
    return Category.find({ isDeleted: false })
        .select("name")
        .sort({ name: 1 });
};