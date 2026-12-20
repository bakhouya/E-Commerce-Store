
const { log: auditLog } = require('../modules/audit/audit.service');

// ================================================================================
// logAction: generic audit log helper
// --------------------------------------------------------------------------------
// Why?
//   - Avoids duplicating logCityAction / logUserAction / logProductAction ...
//   - Centralizes the metadata shape (target + message + extra).
// How to use?
//   - logAction('user:created', req, actor, { id, label }, 'Création ...')
//   - logAction('city:deleted', req, actor, { id, label }, 'Suppression ...', { extra })
// ================================================================================
const logAction = (action, req, actor, target, message, extra = {}) => {
  auditLog({
    action,
    req,
    actor,
    metadata: {
      targetId: target._id || target.id,
      targetLabel: target.title || target.username || target.name,
      message,
      ...extra,
    },
  });
};
// ================================================================================



module.exports = { logAction };