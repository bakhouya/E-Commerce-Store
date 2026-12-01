

const asyncHandler  = require('../../utils/asyncHandler');
const ApiResponse   = require('../../utils/ApiResponse');
const AuditLog      = require('../../models/audit/audit-log.model');

// ================================================================================
// listLogs: return paginated audit logs (admin only)
// --------------------------------------------------------------------------------
// Why?
//   - Allows admins to inspect security events.
//   - Supports filtering by action and actor.
// What happens here?
//   1. Reads query params (page, limit, action, actor).
//   2. Applies filters.
//   3. Returns paginated results sorted by createdAt desc.
// ================================================================================
const listLogs = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 20, 100);
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.action) filter.action = req.query.action;
  if (req.query.actor) filter.actor = req.query.actor;

  const [logs, total] = await Promise.all([
    AuditLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    AuditLog.countDocuments(filter),
  ]);

  return ApiResponse.success(res, {
    logs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});
// ================================================================================

module.exports = { listLogs };