const router = require('express').Router();
const { protect, requirePermission } = require('../auth/auth.middleware');
const { cacheMiddleware, invalidateCache } = require('../../middlewares/cache.middleware');
const validate = require('../../middlewares/validate.middleware');
const { createUserSchema, updateUserSchema, listUsersQuerySchema } = require('./user.validator');
const userController = require('./user.controller');

// ================================================================================
//  IMPORTANT: Static routes MUST come before dynamic /:id
// --------------------------------------------------------------------------------
// Why?
//   - Express matches routes in order. If /:id comes first, /deleted and /minimal
//     are treated as :id values.
// ================================================================================

// Static routes first
router.get(
  '/',
  protect,
  requirePermission('user:read'),
  validate(listUsersQuerySchema, 'query'),
  cacheMiddleware((req) => `users:list:${JSON.stringify(req.query)}`),
  userController.getAllUsers
);

router.get(
  '/minimal',
  protect,
  requirePermission('user:read'),
  validate(listUsersQuerySchema, 'query'),
  cacheMiddleware((req) => `users:minimal:${JSON.stringify(req.query)}`),
  userController.getUsersMinimal
);

router.get(
  '/deleted',
  protect,
  requirePermission('user:read'),
  validate(listUsersQuerySchema, 'query'),
  userController.getDeletedUsers
);

// Dynamic routes after static ones
router.get(
  '/:id',
  protect,
  requirePermission('user:read'),
  cacheMiddleware((req) => `user:${req.params.id}`),
  userController.getUserById
);

// ================================================================================
// Write routes
// ================================================================================
router.post(
  '/',
  protect,
  requirePermission('user:create'),
  validate(createUserSchema),
  invalidateCache('users:list'),
  userController.createUser
);

router.put(
  '/:id',
  protect,
  requirePermission('user:update'),
  validate(updateUserSchema),
  invalidateCache(['users:list', (req) => `user:${req.params.id}`]),
  userController.updateUser
);

router.delete(
  '/:id',
  protect,
  requirePermission('user:delete'),
  invalidateCache(['users:list', (req) => `user:${req.params.id}`]),
  userController.deleteUser
);

router.put(
  '/:id/restore',
  protect,
  requirePermission('user:update'),
  invalidateCache(['users:list', (req) => `user:${req.params.id}`]),
  userController.restoreUser
);

router.delete(
  '/:id/hard',
  protect,
  requirePermission('user:delete'),
  invalidateCache(['users:list', (req) => `user:${req.params.id}`]),
  userController.hardDeleteUser
);

module.exports = router;