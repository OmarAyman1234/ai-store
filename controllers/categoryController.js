import { listCategories } from "../services/categoryService.js";

export const getCategories = async (req, res) => {
    const categories = await listCategories();

    res.status(200).json({
        message: `Retrieved ${categories.length} categories.`,
        categories
    });
}