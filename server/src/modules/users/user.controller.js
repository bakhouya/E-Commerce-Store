

const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const userService = require('./user.service');

// ================================================================================
// getAllUsers: GET /users
// ================================================================================
const getAllUsers = asyncHandler(async (req, res) => {
  const result = await userService.getAllUsers(req.query, req.user?._id);
  return ApiResponse.success(res, result);
});
// ================================================================================

// ================================================================================
// getUsersMinimal: GET /users/minimal
// ================================================================================
const getUsersMinimal = asyncHandler(async (req, res) => {
  const result = await userService.getUsersMinimal(req.query);
  return ApiResponse.success(res, result);
});
// ================================================================================

// ================================================================================
// getUserById: GET /users/:id
// ================================================================================
const getUserById = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);
  return ApiResponse.success(res, { user });
});
// ================================================================================

// ================================================================================
// createUser: POST /users
// ================================================================================
const createUser = asyncHandler(async (req, res) => {
  const user = await userService.createUser(req.body, req, req.user);
  return ApiResponse.success(res, { user }, 201, 'Utilisateur créé avec succès.');
});
// ================================================================================

// ================================================================================
// updateUser: PUT /users/:id
// ================================================================================
const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.updateUser(req.params.id, req.body, req, req.user);
  return ApiResponse.success(res, { user }, 200, 'Utilisateur mis à jour avec succès.');
});
// ================================================================================

// ================================================================================
// deleteUser: DELETE /users/:id (soft delete)
// ================================================================================
const deleteUser = asyncHandler(async (req, res) => {
  await userService.deleteUser(req.params.id, req, req.user);
  return ApiResponse.success(res, null, 200, 'Utilisateur supprimé avec succès (soft delete).');
});
// ================================================================================

// ================================================================================
// getDeletedUsers: GET /users/deleted
// ================================================================================
const getDeletedUsers = asyncHandler(async (req, res) => {
  const result = await userService.getDeletedUsers(req.query);
  return ApiResponse.success(res, result);
});
// ================================================================================

// ================================================================================
// restoreUser: PUT /users/:id/restore
// ================================================================================
const restoreUser = asyncHandler(async (req, res) => {
  const user = await userService.restoreUser(req.params.id, req, req.user);
  return ApiResponse.success(res, { user }, 200, 'Utilisateur restauré avec succès.');
});
// ================================================================================

// ================================================================================
// hardDeleteUser: DELETE /users/:id/hard
// ================================================================================
const hardDeleteUser = asyncHandler(async (req, res) => {
  await userService.hardDeleteUser(req.params.id, req, req.user);
  return ApiResponse.success(res, null, 200, 'Utilisateur supprimé définitivement.');
});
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