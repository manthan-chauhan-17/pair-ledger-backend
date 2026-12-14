export const getPagination = (page = 1, limit = 10) => {
    const currentPage = Math.max(1, Number(page) || 1);

    const pageLimit = Math.min(
        100,
        Math.max(1, Number(limit) || 10)
    );

    const skip = (currentPage - 1) * pageLimit;

    return {
        page: currentPage,
        limit: pageLimit,
        skip
    };
};

export const getPaginationMeta = (
    totalItems,
    page,
    limit
) => {
    const totalPages = Math.ceil(totalItems / limit);

    return {
        currentPage: page,
        totalPages,
        totalItems,
        limit,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1
    };
};