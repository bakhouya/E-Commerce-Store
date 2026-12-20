

/* ================================================================================ */
// ApiError: a custom error class for operational (expected) errors
/* ================================================================================ */
/* Why?
/*  We need a consistent way to throw errors with an HTTP status code.
/*  Plain Error objects do not carry status codes, so the error handler
/*  would have to guess or default to 500.
/* Why extend Error?
/*  Keeps stack traces, instanceof checks, and compatibility with Node.js
/*  error handling.
/* Why statusCode?
/*  Tells the error handler which HTTP status to send (400, 401, 403, 404...).
/* Why details?
/*  Optional field for extra context (e.g. validation errors per field).
/* Why isOperational = true?
/*  Marks the error as expected (not a programming bug).
/*  The error handler can decide to expose the message to the client only
/*  for operational errors, and hide internal details for programming bugs.
/* WError.captureStackTrace?
/*  Removes the constructor call from the stack trace, so the trace starts
/*  at the place where the error was actually thrown.
/* Result:
/*  A clean, typed error that carries everything the error handler needs.
/* ================================================================================ */
class ApiError extends Error {

  /* =============================================================================  */
  /* constructor
  /* =============================================================================  */
  /* Why?
  /*  Initializes the error with a status code, a message, and optional details.
  /* =============================================================================  */
  constructor(statusCode, message, details = null) {

    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);

  }
  /* =============================================================================  */

}
/* ================================================================================ */

module.exports = ApiError;