


const router                                = require('express').Router();
const { protect, requirePermission }        = require('../auth/auth.middleware');
const { cacheMiddleware, invalidateCache }  = require('../../middlewares/cache.middleware');
const validate                              = require('../../middlewares/validate.middleware');
const roleController                        = require('./role.controller');
const { createRoleSchema, updateRoleSchema, listRolesQuerySchema } = require('./role.validator');




/* ================================================================================
 * Permissions grouped by resource (for the UI)
 * ================================================================================ */
router.get(
  '/permissions',
  protect,
  requirePermission('role:read'),
  cacheMiddleware('roles:permissions'),
  roleController.getPermissionsGrouped
);

/* ================================================================================
 * Read routes — cached
 * ================================================================================ */
router.get(
  '/',
  protect,
  requirePermission('role:read'),
  validate(listRolesQuerySchema, 'query'),
  cacheMiddleware((req) => `roles:list:${JSON.stringify(req.query)}`),
  roleController.getAllRoles
);

router.get(
  '/:id',
  protect,
  requirePermission('role:read'),
  cacheMiddleware((req) => `role:${req.params.id}`),
  roleController.getRoleById
);

/* ================================================================================
 * Write routes — invalidate cache
 * ================================================================================ */
const invalidateRoleLists = invalidateCache(['roles:list', 'roles:permissions']);

router.post(
  '/',
  protect,
  requirePermission('role:create'),
  validate(createRoleSchema),
  invalidateRoleLists,
  roleController.createRole
);

router.put(
  '/:id',
  protect,
  requirePermission('role:update'),
  validate(updateRoleSchema),
  invalidateCache(['roles:list', 'roles:permissions', (req) => `role:${req.params.id}`]),
  roleController.updateRole
);

router.patch(
  '/:id/toggle',
  protect,
  requirePermission('role:update'),
  invalidateCache(['roles:list', (req) => `role:${req.params.id}`]),
  roleController.toggleRoleActive
);

router.delete(
  '/:id',
  protect,
  requirePermission('role:delete'),
  invalidateCache(['roles:list', 'roles:permissions', (req) => `role:${req.params.id}`]),
  roleController.deleteRole
);



module.exports = router;