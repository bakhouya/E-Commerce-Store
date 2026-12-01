


const mongoose = require('mongoose');

// ================================================================================
// auditLogSchema: records security and business events
// --------------------------------------------------------------------------------
// Why?
//   - Provides a tamper-evident trail of important actions (login, logout,
//     password change, failed attempts, admin actions).
//   - Useful for security investigations, compliance, and debugging.
// What fields?
//   - action: the event type (e.g. 'login', 'password_change').
//   - actor: the user who performed the action (if authenticated).
//   - actorUsername: denormalized for quick lookup without a join.
//   - ip / userAgent: request context for forensics.
//   - metadata: extra details (e.g. reason, target resource).
//   - createdAt: when the event happened (indexed for time-range queries).
// Why no updatedAt?
//   - Audit logs are append-only; they are never updated.
// ================================================================================
const auditLogSchema = new mongoose.Schema(
  {
    action: {type: String, required: true, index: true},
    actor: {type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true},
    actorUsername: {type: String, default: null},
    ip: {type: String, default: null},
    userAgent: {type: String, default: null},
    metadata: {type: Object, default: {}},
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  }
);
// ================================================================================

// ================================================================================
// Index for time-range queries
// ================================================================================
auditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
// ================================================================================
