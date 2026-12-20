
const Role                                              = require('../../models/accounts/role.model');
const Permission                                        = require('../../models/accounts/permission.model');
const ApiError                                          = require('../../utils/ApiError');
const { getPagination, buildPaginationMeta }            = require('../../utils/pagination');
const { findRoleOrThrow, groupPermissionsByResource }   = require('./role.helpers');
const { logAction }                                     = require('../../utils/auditLog');
const { applyChanges }                                  = require('../../utils/applyChanges');
const { slugify }                                       = require('../../utils/slugify');
const { ROLE_PUBLIC_FIELDS, ROLE_ID_FIELDS, ALLOWED_UPDATE_FIELDS, ROLE_AUDIT_ACTIONS, ROLE_MESSAGES } = require('./role.constants');




/* ================================================================================
 * handleDuplicate: translate E11000 to a 409 ApiError
 * ================================================================================ */
const handleDuplicate = (err) => {
  if (err?.code === 11000) {throw new ApiError(409, ROLE_MESSAGES.ALREADY_EXISTS);}
  throw err;
};



/* ================================================================================
 * getPermissionsGrouped: list all permissions grouped by resource
 * --------------------------------------------------------------------------------
 * The UI displays permissions grouped by resource (product, order, user, ...).
 * Each group has a resource name and a list of permissions.
 * ================================================================================ */
const getPermissionsGrouped = async () => {
  const permissions = await Permission.find({})
    .select('label title description')
    .sort({ label: 1 })
    .lean();

  return groupPermissionsByResource(permissions);
};





/* ================================================================================
 * getAllRoles: paginated list of roles (admin)
 * ================================================================================ */
const getAllRoles = async (query = {}) => {

    const { page, limit, skip } = getPagination(query);
    const filter = {};
    if (query.is_active !== undefined) {
        filter.is_active = query.is_active === 'true' || query.is_active === true;
    }
    if (query.is_system !== undefined) {
        filter.is_system = query.is_system === 'true' || query.is_system === true;
    }
    if (query.search) {
        filter.$or = [
        { title: { $regex: query.search, $options: 'i' } },
        { slug: { $regex: query.search, $options: 'i' } },
        ];
    }
    const [roles, total] = await Promise.all([
        Role.find(filter).select(ROLE_PUBLIC_FIELDS).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
        Role.countDocuments(filter),
    ]);

    return { roles, pagination: buildPaginationMeta(total, page, limit) };

};



/* ================================================================================
 * getRoleById: fetch a single role (admin)
 * ================================================================================ */
const getRoleById = async (roleId) => {
  const role = await Role.findOne({ _id: roleId })
    .select(ROLE_ID_FIELDS)
    .populate({ path: 'permissions', select: 'title description' })
    .lean();

  if (!role) throw new ApiError(404, ROLE_MESSAGES.NOT_FOUND);
  return role;
};




/* ================================================================================
 * createRole: admin creates a new role
 * ================================================================================ */
const createRole = async (data, req = null, actor = null) => {

    const { title, description, permissions = [], is_active } = data;

    // Auto-generate the slug from the title
    const slug = slugify(title);

    const exists = await Role.findOne({ slug }).lean();
    if (exists) throw new ApiError(409, ROLE_MESSAGES.ALREADY_EXISTS);

    // Validate permission ids
    if (permissions.length > 0) {
        const validPerms = await Permission.countDocuments({ _id: { $in: permissions } });
        if (validPerms !== permissions.length) {
            throw new ApiError(400, ROLE_MESSAGES.PERMISSION_NOT_FOUND);
        }
    }

    let role;
    try {
        role = await Role.create({ title, slug, description, permissions, is_active: is_active ?? true });
    } catch (err) {
        handleDuplicate(err);
    }

    logAction(ROLE_AUDIT_ACTIONS.ROLE_CREATED,req,actor,role,ROLE_MESSAGES.CREATED(role.title));
    return getRoleById(role._id);

};



/* ================================================================================
 * updateRole: admin updates a role
 * --------------------------------------------------------------------------------
 * System roles cannot be modified.
 * Slug is immutable (used in code).
 * Permissions can be updated.
 * ================================================================================ */
const updateRole = async (roleId, data, req = null, actor = null) => {

    const role = await findRoleOrThrow(roleId);
    if (role.is_system) {
        throw new ApiError(403, ROLE_MESSAGES.CANNOT_UPDATE_SYSTEM);
    }
    if (data.slug !== undefined) {
        throw new ApiError(400, ROLE_MESSAGES.SLUG_IMMUTABLE);
    }
    // Validate permission ids
    if (data.permissions && data.permissions.length > 0) {
        const validPerms = await Permission.countDocuments({ _id: { $in: data.permissions } });
        if (validPerms !== data.permissions.length) {
        throw new ApiError(400, ROLE_MESSAGES.PERMISSION_NOT_FOUND);
        }
    }
    const modifications = applyChanges(role, data, ALLOWED_UPDATE_FIELDS);
    if (!Object.keys(modifications).length) {
        throw new ApiError(400, ROLE_MESSAGES.NO_MODIFICATION);
    }
    try {
        await role.save();
    } catch (err) {
        handleDuplicate(err);
    }
    logAction( ROLE_AUDIT_ACTIONS.ROLE_UPDATED, req, actor, role, ROLE_MESSAGES.UPDATED(role.title), { modifications });
    return getRoleById(role._id);

};




/* ================================================================================
 * toggleRoleActive: activate or deactivate a role
 * --------------------------------------------------------------------------------
 * Inactive roles cannot be assigned to users.
 * System roles cannot be deactivated.
 * ================================================================================ */
const toggleRoleActive = async (roleId, req = null, actor = null) => {

  const role = await findRoleOrThrow(roleId);
  if (role.is_system) {
    throw new ApiError(403, ROLE_MESSAGES.CANNOT_UPDATE_SYSTEM);
  }
  role.is_active = !role.is_active;
  await role.save();
  logAction(
    role.is_active ? ROLE_AUDIT_ACTIONS.ROLE_ACTIVATED : ROLE_AUDIT_ACTIONS.ROLE_DEACTIVATED,
    req,
    actor,
    role,
    role.is_active ? ROLE_MESSAGES.ACTIVATED(role.title) : ROLE_MESSAGES.DEACTIVATED(role.title)
  );
  return getRoleById(role._id);

};




/* ================================================================================
 * deleteRole: hard delete a role
 * --------------------------------------------------------------------------------
 * System roles cannot be deleted.
 * Roles assigned to users cannot be deleted.
 * ================================================================================ */
const deleteRole = async (roleId, req = null, actor = null) => {

    const role = await findRoleOrThrow(roleId);

    if (role.is_system) {
        throw new ApiError(403, ROLE_MESSAGES.CANNOT_DELETE_SYSTEM);
    }

    const User = require('../../models/accounts/user.model');
    const userCount = await User.countDocuments({ roles: roleId, deleted_at: null });
    if (userCount > 0) {
        throw new ApiError(409, 'Ce rôle est assigné à des utilisateurs.');
    }

    const target = { _id: role._id, title: role.title };

    await Role.deleteOne({ _id: role._id });

    logAction( ROLE_AUDIT_ACTIONS.ROLE_DELETED, req, actor, target, ROLE_MESSAGES.DELETED(target.title));
    return true;

};



module.exports = {
  getPermissionsGrouped,
  getAllRoles,
  getRoleById,
  createRole,
  updateRole,
  toggleRoleActive,
  deleteRole,
};
