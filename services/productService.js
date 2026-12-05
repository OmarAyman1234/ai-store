import { Product } from "../models/Product.js";
// This import is needed otherwise population won't work.
import { Category } from "../models/Category.js";

import { buildPagination } from "../utils/buildPagination.js";
import { normalizeText } from "../utils/normalizeText.js";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const runListing = async (
    filter, page, limit, sort = { createdAt: -1, _id: -1}
) => {
    const [products, totalProducts] = await Promise.all([
        Product.find(filter)
        .limit(limit)
        .skip((page - 1) * limit)
        .sort(sort)
        .populate({
            path: "category",
            select: "name",
            match: { isDeleted: false } // populate cat if not deleted, else don't populate it bec it is null
        }), 
        Product.countDocuments(filter)
    ]);

    return {
        products,
        totalProducts,
        ...buildPagination(page, limit, totalProducts)
    }
}

export const listProducts = async (filter = {}, page = 1, limit = 10, q = "") => {
    if(!q) {
        return runListing(filter, page, limit); //normal listing
    }
    q = normalizeText(q);

    const searchFilter = {
        ...filter,
        $text: { $search: q }
    }

    const textResult = await runListing(
        searchFilter,
        page, limit, 
        { score: { $meta: "textScore" }, createdAt: -1, _id: -1 }
    )

    if(textResult.totalProducts > 0) { return textResult }

    // fallback to regex if the user typed something like "ph" instead of "phone"
    const regex = new RegExp(escapeRegex(q), "i");
    return runListing({
        ...filter,
        $or: [
            { name: regex },
            { description: regex },
            { keywords: regex }
        ]
    }, page, limit)
}

export const listSingleProduct = async (id, filter = {}) => {
    return Product.findOne({ _id: id, ...filter })
        .populate({
            path: "category",
            select: "name",
            match: { isDeleted: false }
        });
}