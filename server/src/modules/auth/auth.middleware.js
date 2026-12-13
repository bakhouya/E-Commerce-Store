const jwt           = require('jsonwebtoken');
const asyncHandler  = require('../../utils/asyncHandler');
const ApiError      = require('../../utils/ApiError');
const env           = require('../../config/env');
const User          = require('../../models/accounts/user.model');
// const Role          = require('../../models/accounts/role.model');
// const Permission    = require('../../models/accounts/permission.model');


// ================================================================================
// protect: authenticate the user without populating roles
// --------------------------------------------------------------------------------
// Why?
//   - Populating roles + permissions on EVERY protected request is expensive
//     (3 extra DB queries).
//   - Most routes only need the user's id; permissions are checked only when
//     requirePermission is used.
//   - getProfile explicitly populates when it needs the full profile.
// ================================================================================
const protect = asyncHandler(async (req, res, next) => {
    let token;
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      throw new ApiError(401, 'Authentification requise. Veuillez vous connecter.');
    }

    let decoded;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        throw new ApiError(401, 'Votre session a expiré. Veuillez vous reconnecter.');
      }
      throw new ApiError(401, 'Token invalide. Veuillez vous reconnecter.');
    }

    if (decoded.type === 'refresh') {
      throw new ApiError(401, 'Type de token invalide. Utilisez un access token.');
    }

    // No populate here — just the user
    const user = await User.findOne({_id: decoded.sub, deleted_at: null, is_active: true}).lean();  

    if (!user) {
      throw new ApiError(401, 'Compte introuvable ou désactivé. Veuillez contacter le support.');
    }

    req.user = user;
    next();
});
const optionalAuth = asyncHandler(async (req, res, next) => {

    let token;
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) return next();  

    try {
      const decoded = jwt.verify(token, env.JWT_SECRET);
      const user = await User.findOne({ _id: decoded.sub, deleted_at: null, is_active: true}).lean();
      if (user) req.user = user;
    } catch {/* ignore */ }
    next();

});
// ================================================================================




// ================================================================================
// restrictTo
// --------------------------------------------------------------------------------
// Why?
//   - Restricts a route to specific roles (e.g. only 'admin' can delete users).
// What happens here?
//   - Ensures the user is authenticated (req.user exists).
//   - Superusers bypass all role checks.
//   - Extracts role slugs from the populated roles.
//   - Checks if the user has at least one of the allowed roles.
// Why slugs and not IDs?
//   - Slugs are stable, readable, and safe to hardcode in code (e.g. 'admin').
//   - IDs can change between environments.
// Result:
//   - Only users with an allowed role (or superusers) can proceed.
// ================================================================================
const restrictTo = (...roles) => (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Authentification requise. Veuillez vous connecter.'));
  }

  if (req.user.is_superuser) {
    return next();
  }

  const userRoles = req.user.roles.map((role) =>
    typeof role === 'object' ? role.slug : role
  );

  const hasRole = roles.some((role) => userRoles.includes(role));
  if (!hasRole) {
    return next(new ApiError(403, 'Accès refusé. Vous n\'avez pas les droits nécessaires pour cette action.'));
  }

  next();
};
// ================================================================================




// ================================================================================
// requirePermission
// --------------------------------------------------------------------------------
// Why?
//   - Finer-grained than restrictTo: checks a specific permission label
//     (e.g. 'product:create') regardless of which role grants it.
// What happens here?
//   - Ensures the user is authenticated (req.user exists).
//   - Superusers bypass all permission checks.
//   - Flattens all permissions from all roles into a single list.
//   - Checks if the required permission is present.
// Why flatten permissions?
//   - A user may have multiple roles; a permission can come from any of them.
//   - We only need the labels to check access.
// Result:
//   - Only users with the required permission (or superusers) can proceed.
// ================================================================================
const requirePermission = (permissionLabel) => (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Authentification requise. Veuillez vous connecter.'));
  }

  if (req.user.is_superuser) {
    return next();
  }

  const permissions = req.user.roles.flatMap((role) =>
    typeof role === 'object' && role.permissions
      ? role.permissions.map((p) => (typeof p === 'object' ? p.label : p))
      : []
  );

  if (!permissions.includes(permissionLabel)) {
    return next(new ApiError(403, `Permission requise : "${permissionLabel}". Contactez un administrateur.`));
  }

  next();
};
// ================================================================================

module.exports = { protect, restrictTo, requirePermission, optionalAuth };