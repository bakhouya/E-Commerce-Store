

const AuditLog = require('../../models/audit/audit-log.model');
const logger = require('../../config/logger');

// ================================================================================
// log: record an audit event
// --------------------------------------------------------------------------------
// Why?
//   - Centralizes the audit logging logic so callers don't repeat it.
//   - Extracts request context (IP, user agent) automatically when req is passed.
// What happens here?
//   1. Builds the audit entry from the provided data.
//   2. Saves it to the DB.
//   3. On failure, logs the error but does NOT throw.
// Why not throw?
//   - Audit logging must never break the main flow. If the DB is slow or fails,
//     the user's action should still succeed.
// Result:
//   - A reliable, non-blocking audit trail.
// ================================================================================
const log = async ({ action, req = null, actor = null, metadata = {} }) => {
  try {
    const entry = {
      action,
      actor: actor?._id || null,
      actorUsername: actor?.username || null,
      ip: req?.ip || null,
      userAgent: req?.headers?.['user-agent'] || null,
      metadata,
    };

    await AuditLog.create(entry);
  } catch (err) {
    // Audit failures must not break the main flow
    logger.error({ err, action }, 'Failed to write audit log');
  }
};

module.exports = { log };