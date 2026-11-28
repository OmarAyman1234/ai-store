import { Product } from "../models/Product.js";
// This import is needed otherwise population won't work.
import { Category } from "../models/Category.js";

import { buildPagination } from "../utils/buildPagination.js";

export const listProducts = async (filter = {}, page = 1, limit = 10) => {

    const products = await Product.find()
        .where(filter)
        .limit(limit)
        .skip((page - 1) * limit)
        .sort({ createdAt: -1, _id: -1 })
        .populate({
            path: "category",
            select: "name",
            match: { isDeleted: false } // populate cat if not deleted, else don't populate it bec it is null
        });   

    const totalProducts = await Product.countDocuments(filter);  
    
    return {
        products,
        totalProducts,
        ...buildPagination(page, limit, totalProducts)
    }
}

export const listSingleProduct = async (id, filter = {}) => {
    return Product.findOne({ _id: id, ...filter })
        .populate({
            path: "category",
            select: "name",
            match: { isDeleted: false }
        });
}