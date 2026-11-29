import { listProducts, listSingleProduct } from "../services/productService.js";
import { AppError } from "../utils/AppError.js";

const PRODUCT_FILTERS = {
    user: { isDeleted: false },
    admin: {}
};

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
export const getProductsUser = handleListing(PRODUCT_FILTERS.user);
export const getProductsAdmin = handleListing(PRODUCT_FILTERS.admin);

const handleSingleProduct = (filter) => async (req, res) => {
    const prodId = req.validated.params.id;
    const product = await listSingleProduct(prodId, filter);

    if(!product) {
        throw new AppError("Product not found", 404);
    }

    res.status(200).json({
        message: "Product retrieved successfully" ,
        product
    })
}
export const getSingleProductUser = handleSingleProduct(PRODUCT_FILTERS.user)
export const getSingleProductAdmin = handleSingleProduct(PRODUCT_FILTERS.admin)


const handleSearchingProducts = (filter) => async (req, res) => {
    const { q, page, limit } = req.validated.query
    const result = await listProducts(filter, page, limit, q);

    if(result.products.length === 0) {
        throw new AppError(`No products match "${q}"`, 404);
    }

    res.status(200).json({ 
        message: `${result.products.length} product(s) retrieved successfully.`,
        ...result
    })
}
export const searchProductsUser = handleSearchingProducts(PRODUCT_FILTERS.user)
export const searchProductsAdmin = handleSearchingProducts(PRODUCT_FILTERS.admin);