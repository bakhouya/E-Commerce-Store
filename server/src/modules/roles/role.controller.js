


const asyncHandler      = require('../../utils/asyncHandler');
const ApiResponse       = require('../../utils/ApiResponse');
const roleService       = require('./role.service');


const getPermissionsGrouped = asyncHandler(async (req, res) => {
  const permissions = await roleService.getPermissionsGrouped();
  return ApiResponse.success(res, { permissions });
});

const getAllRoles = asyncHandler(async (req, res) => {
  const result = await roleService.getAllRoles(req.query);
  return ApiResponse.success(res, result);
});

const getRoleById = asyncHandler(async (req, res) => {
  const role = await roleService.getRoleById(req.params.id);
  return ApiResponse.success(res, { role });
});

const createRole = asyncHandler(async (req, res) => {
  const role = await roleService.createRole(req.body, req, req.user);
  return ApiResponse.success(res, { role }, 201, 'Rôle créé avec succès.');
});

const updateRole = asyncHandler(async (req, res) => {
  const role = await roleService.updateRole(req.params.id, req.body, req, req.user);
  return ApiResponse.success(res, { role }, 200, 'Rôle mis à jour avec succès.');
});

const toggleRoleActive = asyncHandler(async (req, res) => {
  const role = await roleService.toggleRoleActive(req.params.id, req, req.user);
  return ApiResponse.success(res, { role }, 200, 'Statut du rôle mis à jour avec succès.');
});

const deleteRole = asyncHandler(async (req, res) => {
  await roleService.deleteRole(req.params.id, req, req.user);
  return ApiResponse.success(res, null, 200, 'Rôle supprimé avec succès.');
});


module.exports = {
  getPermissionsGrouped,
  getAllRoles,
  getRoleById,
  createRole,
  updateRole,
  toggleRoleActive,
  deleteRole,
};