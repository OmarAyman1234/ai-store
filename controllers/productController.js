import { Product } from "../models/Product.js";
// This import is needed otherwise population won't work.
import { Category } from "../models/Category.js";
import { AppError } from "../utils/AppError.js";
import { buildPagination } from "../utils/buildPagination.js";

export const getProductsUser = async (req, res, next) => {
    const { page, limit } = req.validated.query;

    const products = await Product.find()
        .where({ isDeleted: false })
        .limit(limit)
        .skip((page - 1) * limit)
        .sort({ createdAt: -1, _id: -1 })
        .populate({
            path: "category",
            select: "name",
            match: { isDeleted: false }
        });

    if(products.length === 0) {
        throw new AppError("No products available.", 404);
    }

    const totalProducts = await Product.countDocuments({ isDeleted: false });

    res.status(200).json({ 
        message: `Retrieved ${ products.length } products.`,
        products,
        totalProducts,
        ...buildPagination(page, limit, totalProducts)
    })
}