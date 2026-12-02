
const User = require('../../models/accounts/user.model');
const Role = require('../../models/accounts/role.model');
const ApiError = require('../../utils/ApiError');
const {USER_PUBLIC_FIELDS, USER_LIST_FIELDS, ALLOWED_UPDATE_FIELDS, USER_AUDIT_ACTIONS} = require('./user.constants');
const { getPagination, buildPaginationMeta } = require('../../utils/pagination');
const { findUserOrThrow, logUserAction } = require('./user.helpers');








// ================================================================================
// getAllUsers: paginated list of users (admin)
// --------------------------------------------------------------------------------
// Why?
//   - Returns a paginated list with optional search and is_active filter.
//   - Excludes the current user and all superusers.
// ================================================================================
const getAllUsers = async (query = {}, currentUserId = null) => {

  const { page, limit, skip } = getPagination(query);

  const andConditions = [{ deleted_at: null }];

  if (currentUserId) andConditions.push({ _id: { $ne: currentUserId } });
  andConditions.push({ is_superuser: false });

  if (query.is_active !== undefined) {
    andConditions.push({ is_active: query.is_active === 'true' || query.is_active === true });
  }

  if (query.role) {
    const roleDoc = await Role.findOne({ slug: query.role }).select('_id').lean();
    andConditions.push({ roles: roleDoc ? roleDoc._id : null });
  }

  if (query.search) {
    andConditions.push({
      $or: [
        { phone: { $regex: query.search, $options: 'i' } },
        { email: { $regex: query.search, $options: 'i' } },
        { full_name: { $regex: query.search, $options: 'i' } },
      ],
    });
  }

  const filter = { $and: andConditions };

  const [users, total] = await Promise.all([
    User.find(filter).select(USER_PUBLIC_FIELDS).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);

  return { users, pagination: buildPaginationMeta(total, page, limit) };
};
// ================================================================================

// ================================================================================
// getUsersMinimal: minimal list (full_name + phone only)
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

// ================================================================================
// getUserById: fetch a single user (admin)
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
// ================================================================================
const createUser = async (data, req = null, actor = null) => {
    const { username, email, password, full_name, phone, role, is_active } = data;

    const exists = await User.findOne({$or: [{ username }, { email }], deleted_at: null}).lean();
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

    logUserAction(
      USER_AUDIT_ACTIONS.USER_CREATED,
      req,
      actor,
      user,
      `Création de l'utilisateur "${user.username}".`
    );

    return getUserById(user._id);
};
// ================================================================================

// ================================================================================
// updateUser: admin updates a user
// ================================================================================
const updateUser = async (userId, data, req = null, actor = null) => {
    const user = await findUserOrThrow(userId);

    const modifications = {};

    ALLOWED_UPDATE_FIELDS.forEach((field) => {
      if (data[field] !== undefined && data[field] !== user[field]) {
        modifications[field] = { avant: user[field], après: data[field] };
        user[field] = data[field];
      }
    });

    if (data.is_active === false) {user.refresh_token_hash = null;}

    await user.save();

    if (Object.keys(modifications).length > 0) {
      logUserAction(
        USER_AUDIT_ACTIONS.USER_UPDATED,
        req,
        actor,
        user,
        `Mise à jour de l'utilisateur "${user.username}".`, { modifications }
      );
    }

    return getUserById(user._id);
};
// ================================================================================

// ================================================================================
// deleteUser: soft delete (sets deleted_at)
// ================================================================================
const deleteUser = async (userId, req = null, actor = null) => {
    const user = await findUserOrThrow(userId);

    user.deleted_at = new Date();
    user.is_active = false;
    user.refresh_token_hash = null;
    await user.save();

    logUserAction(
      USER_AUDIT_ACTIONS.USER_DELETED,
      req,
      actor,
      user,
      `Suppression (soft delete) de l'utilisateur "${user.username}".`
    );

    return true;
};
// ================================================================================

// ================================================================================
// getDeletedUsers: list soft-deleted users (admin)
// ================================================================================
const getDeletedUsers = async (query = {}) => {
    const { page, limit, skip } = getPagination(query);

    const filter = { deleted_at: { $ne: null } };

    const [users, total] = await Promise.all([
      User.find(filter).select(USER_PUBLIC_FIELDS + ' deleted_at').sort({ deleted_at: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(filter),
    ]);

    return { users, pagination: buildPaginationMeta(total, page, limit) };
};
// ================================================================================

// ================================================================================
// restoreUser: restore a soft-deleted user
// ================================================================================
const restoreUser = async (userId, req = null, actor = null) => {
    const user = await findUserOrThrow(userId, { deleted: true });

    user.deleted_at = null;
    user.is_active = true;
    await user.save();

    logUserAction(
      USER_AUDIT_ACTIONS.USER_RESTORED,
      req,
      actor,
      user,
      `Restauration de l'utilisateur "${user.username}".`
    );

    return getUserById(user._id);
};
// ================================================================================

// ================================================================================
// hardDeleteUser: permanently remove a soft-deleted user from the DB
// ================================================================================
const hardDeleteUser = async (userId, req = null, actor = null) => {
    const user = await findUserOrThrow(userId, { deleted: true });

    const target = { _id: user._id, username: user.username };

    await User.deleteOne({ _id: user._id });

    logUserAction(
      USER_AUDIT_ACTIONS.USER_HARD_DELETED,
      req,
      actor,
      target,
      `Suppression définitive de l'utilisateur "${target.username}".`
    );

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