

// ================================================================================
// ApiResponse: standardizes the shape of HTTP responses
// --------------------------------------------------------------------------------
// Why?
//   - Every endpoint should return the same envelope: { success, data } or
//     { success, message, details }.
//   - Consistency makes the API predictable for clients and easier to test.
// Why static methods?
//   - No need to instantiate the class; call them directly on the class.
//   - Keeps controllers clean: ApiResponse.success(res, data).
// Why statusCode default 200 for success?
//   - Most successful responses are 200; callers pass 201 for creation, etc.
// Why statusCode default 500 for error?
//   - 500 is the safe fallback when no specific code is provided.
// Why spread details conditionally?
//   - Only include "details" when provided (e.g. validation errors).
//   - Avoids sending an empty or null "details" field.
// Result:
//   - A consistent response format across the entire API.
// ================================================================================
class ApiResponse {

  // ==============================================================================
  // success: send a successful response
  // ------------------------------------------------------------------------------
  // Why?
  //   - Wraps the payload in { success: true, data } so clients can always
  //     check response.success first.
  // ==============================================================================
  static success(res, data, statusCode = 200, message = null) {
    return res.status(statusCode).json({
      success: true, ...(message && { message }), data,
    });
  }

  // ==============================================================================
  // error: send an error response
  // ------------------------------------------------------------------------------
  // Why?
  //   - Wraps the error in { success: false, message, details? }.
  //   - "details" is included only when provided, keeping the payload minimal.
  // ==============================================================================
  static error(res, message, statusCode = 500, details = null) {
    return res.status(statusCode).json({
      success: false,
      message,
      ...(details && { details }),
    });
  }
}

module.exports = ApiResponse;