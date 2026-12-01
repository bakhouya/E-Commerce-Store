


const NodeCache = require('node-cache');

// ================================================================================
// cache: shared in-memory cache for read-heavy, rarely-changing data
// --------------------------------------------------------------------------------
// Why?
//   - Reduces DB load for endpoints like product lists and categories.
//   - Fast (microseconds) and simple (no external service).
// Why these settings?
//   - stdTTL: 60s → data is never older than 1 minute.
//   - checkperiod: 120s → expired keys are cleaned every 2 minutes.
//   - maxKeys: 1000 → hard cap to prevent unbounded memory growth.
//   - useClones: false → faster reads (no deep copy); safe because we never mutate cached data.
// ================================================================================
const cache = new NodeCache({
  stdTTL: 60,
  checkperiod: 120,
  maxKeys: 1000,
  useClones: false,
});

module.exports = cache;