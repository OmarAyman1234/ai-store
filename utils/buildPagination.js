export const buildPagination = (page, limit, total) => {
    const totalPages = Math.ceil(total / limit);
    return {
        totalPages,
        nextPage: page < totalPages ? page + 1 : null,
        prevPage: page > 1 ? page - 1 : null,
    };
};