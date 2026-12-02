



const cache = require('../config/cache');

// ================================================================================
// cacheMiddleware: cache successful GET responses
// --------------------------------------------------------------------------------
// Why?
//   - One-line usage in routes: cacheMiddleware('products:all').
//   - No changes needed in controllers.
// What happens here?
//   1. Builds the cache key (string or function of req).
//   2. If a cached response exists, returns it immediately.
//   3. Otherwise, wraps res.json to store the response on success (2xx).
// Why wrap res.json?
//   - Controllers keep using ApiResponse.success as usual.
//   - The middleware transparently stores the final response body.
// Why only 2xx?
//   - We never cache errors or redirects.
// ================================================================================
const cacheMiddleware = (key) => (req, res, next) => {
    const cacheKey = typeof key === 'function' ? key(req) : key;

    // Return cached response if it exists
    if (cache.has(cacheKey)) {
      return res.json(cache.get(cacheKey));
    }

    const originalJson = res.json.bind(res);

    res.json = (body) => {
      // Cache only successful responses
      if (res.statusCode >= 200 && res.statusCode < 300) {
        cache.set(cacheKey, body);
      }

      return originalJson(body);
    };

    next();
};

// ================================================================================
// invalidateCache: remove one or more keys after a mutation
// --------------------------------------------------------------------------------
// Why?
//   - After creating/updating/deleting data, cached lists become stale.
//   - Call this in the route (before or after the controller) to clear them.
// Why accept arrays?
//   - A single mutation may affect multiple cache keys (e.g. list + item).
// ================================================================================
const invalidateCache = (keys) => (req, res, next) => {
  const list = Array.isArray(keys) ? keys : [keys];

  const prefixes = list.map((key) => typeof key === 'function' ? key(req) : key);

  res.once('finish', () => {
    // Do not invalidate if the operation failed
    if (res.statusCode < 200 || res.statusCode >= 300) return;

    const allKeys = cache.keys();

    prefixes.forEach((prefix) => {
      allKeys.forEach((cacheKey) => {
        if (cacheKey === prefix || cacheKey.startsWith(`${prefix}:`)) {
          cache.del(cacheKey);
        }
      });
    });
  });

  next();
};
// ================================================================================


module.exports = { cacheMiddleware, invalidateCache };