

const Role                      = require('../../models/accounts/role.model');
const ApiError                  = require('../../utils/ApiError');
const { ROLE_MESSAGES }         = require('./role.constants');




/* ================================================================================
 * findRoleOrThrow: find a role or throw a 404
 * ================================================================================ */
const findRoleOrThrow = async (roleId) => {
  const role = await Role.findOne({ _id: roleId });
  if (!role) {
    throw new ApiError(404, ROLE_MESSAGES.NOT_FOUND);
  }
  return role;
};



/* ================================================================================
 * groupPermissionsByResource: group permissions by their resource prefix
 * --------------------------------------------------------------------------------
 * Why?
 *   - The UI displays permissions grouped by resource (product, order, user, ...).
 *   - The label format is "resource:action" (e.g. "product:create").
 * Output:
 *   [
 *     { resource: 'product', permissions: [ { _id, title, description }, ... ] },
 *     { resource: 'order', permissions: [ ... ] },
 *   ]
 * ================================================================================ */
const groupPermissionsByResource = (permissions) => {
  const grouped = {};

  permissions.forEach((perm) => {
    const [resource] = perm.label.split(':');
    if (!grouped[resource]) grouped[resource] = [];
    grouped[resource].push({
      _id: perm._id,
      title: perm.title,
      description: perm.description,
    });
  });

  return Object.entries(grouped).map(([resource, perms]) => ({
    resource,
    permissions: perms,
  }));
};



module.exports = { findRoleOrThrow, groupPermissionsByResource };