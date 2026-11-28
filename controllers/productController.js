import { listProducts } from "../services/productService.js";
import { AppError } from "../utils/AppError.js";

const handleListing = (filter) => async (req, res) => {
    const { page, limit } = req.validated.query;

    const result = await listProducts(filter, page, limit)

    if (result.totalProducts === 0) {
        throw new AppError("No products found", 404);
    }
    if (page > result.totalPages) {
        throw new AppError(`Total pages is ${result.totalPages}, this page is invalid.`, 400);
    }
    res.status(200).json({ 
        message: `Retrieved ${ result.products.length } product(s).`,
        ...result
    })

}
export const getProductsUser = handleListing({ isDeleted: false });
export const getProductsAdmin = handleListing({})
