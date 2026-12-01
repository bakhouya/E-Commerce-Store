


// ================================================================================
// asyncHandler: wraps async route handlers to forward errors to Express
// --------------------------------------------------------------------------------
// Why?
//   - Express does not automatically catch errors thrown in async functions.
//   - Without this wrapper, any rejection inside an async handler would result
//     in an unhandled promise rejection instead of a proper HTTP error response.
// What happens here?
//   - Takes an async function (fn).
//   - Returns a new function with the standard Express signature (req, res, next).
//   - Calls fn and wraps its result in Promise.resolve(...).
//   - If the promise rejects, calls next(err) so Express error middleware runs.
// Why Promise.resolve?
//   - Allows passing both async functions and normal functions returning values.
//   - Ensures .catch always works consistently.
// Result:
//   - No need for try/catch in every controller; errors always reach errorHandler.
// ================================================================================
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
// ================================================================================

module.exports = asyncHandler;