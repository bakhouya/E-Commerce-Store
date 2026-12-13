
// ================================================================================
// parseJsonFields: parse JSON strings in req.body (for multipart requests)
// --------------------------------------------------------------------------------
// Why?
//   - With multipart/form-data, nested objects/arrays (categories, tags, variants)
//     arrive as JSON strings, not as objects.
//   - Joi expects objects/arrays, so we parse these fields before validation.
// Usage:
//   parseJsonFields(['categories', 'tags', 'variants'])
// ================================================================================
const parseJsonFields = (fields = []) => (req, res, next) => {
  if (!req.body) return next();

  for (const field of fields) {
    const value = req.body[field];
    if (typeof value !== 'string') continue;

    try {
      req.body[field] = JSON.parse(value);
    } catch {
      // leave as-is; Joi will reject it with a clear message
    }
  }

  next();
};

module.exports = parseJsonFields;