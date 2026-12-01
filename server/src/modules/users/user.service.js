const User = require('../../models/accounts/user.model');
const Role = require('../../models/accounts/role.model');
const ApiError = require('../../utils/ApiError');
const { log: auditLog } = require('../audit/audit.service');
const {
  USER_PUBLIC_FIELDS,
  USER_LIST_FIELDS,
  ALLOWED_UPDATE_FIELDS,
  USER_AUDIT_ACTIONS,
} = require('./user.constants');
const { getPagination, buildPaginationMeta } = require('../../utils/pagination');



// ================================================================================
// getAllUsers: paginated list of users (admin)
// --------------------------------------------------------------------------------
// Why?
//   - Returns a paginated list with optional search and is_active filter.
// What happens here?
//   1. Builds the filter (deleted_at: null, optional search/is_active).
//   2. Runs countDocuments and find in parallel (fewer round-trips).
//   3. Returns data + pagination metadata.
// ================================================================================
const getAllUsers = async (query = {}) => {
    const { page, limit, skip } = getPagination(query);

    const filter = { deleted_at: null };
    if (query.is_active !== undefined) {
        filter.is_active = query.is_active === 'true' || query.is_active === true;
    }
    if (query.role) {
        const roleDoc = await Role.findOne({ slug: query.role }).select('_id').lean();
        filter.roles = roleDoc ? roleDoc._id : null ;
    }
    if (query.search) {
        filter.$or = [
            { phone: { $regex: query.search, $options: 'i' } },
            { email: { $regex: query.search, $options: 'i' } },
            { full_name: { $regex: query.search, $options: 'i' } },
        ];
    }

    const [users, total] = await Promise.all([
        User.find(filter).select(USER_PUBLIC_FIELDS).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
        User.countDocuments(filter),
    ]);

    return { users, pagination: buildPaginationMeta(total, page, limit) };
};
// ================================================================================



// ================================================================================
// getUsersMinimal: minimal list (full_name + phone only)
// --------------------------------------------------------------------------------
// Why?
//   - Lightweight endpoint for dropdowns/selects (e.g. assigning orders).
//   - Fewer fields = smaller payload = faster.
// ================================================================================
const getUsersMinimal = async (query = {}) => {
  const { page, limit, skip } = getPagination(query);

  const filter = { deleted_at: null };

  const [users, total] = await Promise.all([
    User.find(filter).select(USER_LIST_FIELDS).sort({ full_name: 1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);

  return { users, pagination: buildPaginationMeta(total, page, limit) };
};

// ================================================================================
// getUserById: fetch a single user (admin)
// --------------------------------------------------------------------------------
// Why?
//   - Returns the full public profile, including roles (populated).
// ================================================================================
const getUserById = async (userId) => {
  const user = await User.findOne({ _id: userId, deleted_at: null })
    .select(USER_PUBLIC_FIELDS + ' roles')
    .populate({
      path: 'roles',
      select: 'title description slug permissions',
      populate: {
        path: 'permissions',
        select: 'title description -_id',  
      },
    })
    .lean();

  if (!user) throw new ApiError(404, 'Utilisateur introuvable.');
  return user;
};
// ================================================================================



// ================================================================================
// createUser: admin creates a new user
// --------------------------------------------------------------------------------
// Why?
//   - Admins can create users with a specific role and activation state.
// What happens here?
//   1. Checks username/email uniqueness.
//   2. Resolves the role slug to an ObjectId (if provided).
//   3. Creates the user (password hashed by pre-save hook).
//   4. Logs the event and returns the populated user (same shape as getUserById).
// ================================================================================
const createUser = async (data, req = null, actor = null) => {
  const { username, email, password, full_name, phone, role, is_active } = data;

  const exists = await User.findOne({
    $or: [{ username }, { email }],
    deleted_at: null,
  }).lean();
  if (exists) throw new ApiError(409, 'Nom d\'utilisateur ou email déjà utilisé.');

  let roleId = null;
  if (role) {
    const roleDoc = await Role.findOne({ slug: role }).select('_id').lean();
    if (!roleDoc) throw new ApiError(400, 'Rôle introuvable.');
    roleId = roleDoc._id;
  }

  const user = await User.create({
    username,
    email,
    password,
    full_name,
    phone,
    roles: roleId ? [roleId] : [],
    is_active: is_active ?? false,
  });

  auditLog({
    action: USER_AUDIT_ACTIONS.USER_CREATED,
    req,
    actor,
    metadata: {
      targetUserId: user._id,
      targetUsername: user.username,
      message: `Création de l'utilisateur "${user.username}".`,
    },
  });

  // Return the same shape as getUserById
  return getUserById(user._id);
};

// ================================================================================
// updateUser: admin updates a user
// --------------------------------------------------------------------------------
// Why?
//   - Admins can update profile fields and is_active, but not roles here.
// What happens here?
//   1. Loads the user.
//   2. Applies only whitelisted fields.
//   3. If is_active flips to false, also invalidate sessions.
//   4. Logs the event and returns the populated user (same shape as getUserById).
// ================================================================================
const updateUser = async (userId, data, req = null, actor = null) => {
  const user = await User.findOne({ _id: userId, deleted_at: null });
  if (!user) throw new ApiError(404, 'Utilisateur introuvable.');

  const modifications = {};

  ALLOWED_UPDATE_FIELDS.forEach((field) => {
    if (data[field] !== undefined && data[field] !== user[field]) {
      modifications[field] = { avant: user[field], après: data[field] };
      user[field] = data[field];
    }
  });

  // Invalidate sessions if the account is deactivated
  if (data.is_active === false) {
    user.refresh_token_hash = null;
  }

  await user.save();

  if (Object.keys(modifications).length > 0) {
    auditLog({
      action: USER_AUDIT_ACTIONS.USER_UPDATED,
      req,
      actor,
      metadata: {
        targetUserId: user._id,
        targetUsername: user.username,
        modifications,
        message: `Mise à jour de l'utilisateur "${user.username}".`,
      },
    });
  }

  // Return the same shape as getUserById
  return getUserById(user._id);
};

// ================================================================================
// deleteUser: soft delete (sets deleted_at)
// --------------------------------------------------------------------------------
// Why?
//   - Preserves history and audit trails; the user can no longer log in.
// What happens here?
//   1. Marks deleted_at and deactivates the account.
//   2. Clears refresh_token_hash to invalidate sessions immediately.
//   3. Logs the event.
// ================================================================================
const deleteUser = async (userId, req = null, actor = null) => {
  const user = await User.findOne({ _id: userId, deleted_at: null });
  if (!user) throw new ApiError(404, 'Utilisateur introuvable.');

  user.deleted_at = new Date();
  user.is_active = false;
  user.refresh_token_hash = null;
  await user.save();

  auditLog({
    action: USER_AUDIT_ACTIONS.USER_DELETED,
    req,
    actor,
    metadata: {
      targetUserId: user._id,
      targetUsername: user.username,
      message: `Suppression (soft delete) de l'utilisateur "${user.username}".`,
    },
  });

  return true;
};

// ================================================================================
// getDeletedUsers: list soft-deleted users (admin)
// --------------------------------------------------------------------------------
// Why?
//   - Allows admins to review and restore (or hard-delete) soft-deleted users.
// What happens here?
//   1. Filters only deleted_at != null.
//   2. Paginates and sorts by deleted_at desc.
// ================================================================================
const getDeletedUsers = async (query = {}) => {
  const { page, limit, skip } = getPagination(query);

  const filter = { deleted_at: { $ne: null } };

  const [users, total] = await Promise.all([
    User.find(filter)
      .select(USER_PUBLIC_FIELDS + ' deleted_at')
      .sort({ deleted_at: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  return { users, pagination: buildPaginationMeta(total, page, limit) };
};

// ================================================================================
// restoreUser: restore a soft-deleted user
// --------------------------------------------------------------------------------
// Why?
//   - Allows admins to undo a soft delete without losing data.
// What happens here?
//   1. Finds a soft-deleted user.
//   2. Clears deleted_at and reactivates the account.
//   3. Logs the event.
// ================================================================================
const restoreUser = async (userId, req = null, actor = null) => {
  const user = await User.findOne({ _id: userId, deleted_at: { $ne: null } });
  if (!user) throw new ApiError(404, 'Utilisateur supprimé introuvable.');

  user.deleted_at = null;
  user.is_active = true;
  await user.save();

  auditLog({
    action: USER_AUDIT_ACTIONS.USER_RESTORED,
    req,
    actor,
    metadata: {
      targetUserId: user._id,
      targetUsername: user.username,
      message: `Restauration de l'utilisateur "${user.username}".`,
    },
  });

  return getUserById(user._id);
};

// ================================================================================
// hardDeleteUser: permanently remove a soft-deleted user from the DB
// --------------------------------------------------------------------------------
// Why?
//   - Admins may need to permanently remove a user (e.g. GDPR, cleanup).
//   - Restricted to already soft-deleted users to prevent accidental loss.
// What happens here?
//   1. Finds a soft-deleted user.
//   2. Deletes the document permanently.
//   3. Logs the event (with the target's id/username saved before deletion).
// ================================================================================
const hardDeleteUser = async (userId, req = null, actor = null) => {
  const user = await User.findOne({ _id: userId, deleted_at: { $ne: null } });
  if (!user) throw new ApiError(404, 'Utilisateur supprimé introuvable.');

  const target = { id: user._id, username: user.username };

  await User.deleteOne({ _id: user._id });

  auditLog({
    action: USER_AUDIT_ACTIONS.USER_HARD_DELETED,
    req,
    actor,
    metadata: {
      targetUserId: target.id,
      targetUsername: target.username,
      message: `Suppression définitive de l'utilisateur "${target.username}".`,
    },
  });

  return true;
};
// ================================================================================



module.exports = {
  getAllUsers,
  getUsersMinimal,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getDeletedUsers,
  restoreUser,
  hardDeleteUser,
};