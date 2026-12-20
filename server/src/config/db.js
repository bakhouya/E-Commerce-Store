

const mongoose  = require('mongoose');
const env       = require('./env');
const logger    = require('./logger');

// ================================================================================
// connectDB
// --------------------------------------------------------------------------------
// Why?
//   - Centralizes the MongoDB connection logic in one place.
//   - Called once at startup from server.js.
// What happens here?
//   - Connects to MongoDB using the URI from env.
//   - Logs success with a single, non-sensitive message.
//   - On failure, logs the error message (not the full stack) and re-throws.
// Why re-throw instead of process.exit?
//   - The caller (server.js) decides how to handle the failure.
//   - This keeps the function reusable and testable.
// Why log only error.message and not the full error?
//   - The full error may contain connection strings or credentials.
//   - Only the message is safe to log.
// Why return conn?
//   - Allows the caller to inspect the connection if needed (e.g. host, readyState).
// Result:
//   - A single, safe, and reusable function to connect to MongoDB.
// ================================================================================
const connectDB = async () => {
  try {
    // Connect using the URI from environment variables
    const conn = await mongoose.connect(env.MONGO_URI, {
      autoSelectFamily: false,
      serverSelectionTimeoutMS: 30000
    });

    // Log a safe, non-sensitive success message
    logger.info('Database connected');
    return conn;

  } catch (error) {
    // Log only the message to avoid leaking credentials from the full error
    logger.fatal({ error: error.message }, 'Database connection failed');

    // Re-throw so the caller (server.js) can decide what to do
    throw error;
  }
};
// ================================================================================

module.exports = connectDB;