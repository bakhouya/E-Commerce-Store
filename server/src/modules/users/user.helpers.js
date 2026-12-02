

const User = require('../../models/accounts/user.model');
const ApiError = require('../../utils/ApiError');
const { log: auditLog } = require('../audit/audit.service');

// ================================================================================
// findUserOrThrow: find a user or throw a 404
// --------------------------------------------------------------------------------
// Why?
//   - Avoids repeating the same findOne + null check in every service function.
//   - Centralizes the error message (active vs soft-deleted).
// Params:
//   - userId: the user id
//   - options.deleted: if true, look for a soft-deleted user
// ================================================================================
const findUserOrThrow = async (userId, { deleted = false } = {}) => {

  const filter = deleted ? { _id: userId, deleted_at: { $ne: null } } : { _id: userId, deleted_at: null };

  const user = await User.findOne(filter);
  if (!user) {throw new ApiError(404, deleted ? 'Utilisateur supprimé introuvable.' : 'Utilisateur introuvable.');}
  return user;
  
};

// ================================================================================
// logUserAction: record a user-related audit event
// --------------------------------------------------------------------------------
// Why?
//   - Avoids repeating the same auditLog call in every service function.
//   - Keeps the metadata shape consistent across actions.
// ================================================================================
const logUserAction = (action, req, actor, user, message, extra = {}) => {
  auditLog({
    action,
    req,
    actor,
    metadata: {targetUserId: user._id, targetUsername: user.username, message, ...extra},
  });
};

module.exports = { findUserOrThrow, logUserAction };