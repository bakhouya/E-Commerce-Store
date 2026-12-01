

// ================================================================================
// getPagination: parse and validate pagination query params
// --------------------------------------------------------------------------------
// Why?
//   - Centralizes pagination logic so every module behaves the same way.
//   - Prevents abuse (e.g. limit=1000000).
// What it returns?
//   - page: current page (>= 1)
//   - limit: items per page (1..100)
//   - skip: offset for MongoDB
// Why cap limit at 100?
//   - Protects the DB and network from huge responses.
// ================================================================================
const getPagination = (query = {}) => {
    const page = Math.max(parseInt(query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 100);
    const skip = (page - 1) * limit;

    return { page, limit, skip };
};

// ================================================================================
// buildPaginationMeta: build the pagination metadata for responses
// --------------------------------------------------------------------------------
// Why?
//   - Gives clients everything they need to navigate pages.
// ================================================================================
const buildPaginationMeta = (total, page, limit) => ({
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit) || 1,
    hasNextPage: page * limit < total,
    hasPrevPage: page > 1,
});

module.exports = { getPagination, buildPaginationMeta };