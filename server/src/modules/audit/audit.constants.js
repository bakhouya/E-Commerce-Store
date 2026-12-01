

// ================================================================================
// AUDIT_ACTIONS: centralized list of auditable events
// --------------------------------------------------------------------------------
// Why?
//   - Avoids typos and keeps action names consistent across the codebase.
//   - Makes it easy to list all possible events for documentation or filtering.
// ================================================================================
const AUDIT_ACTIONS = {
  // Auth
  LOGIN_SUCCESS: 'login:success',
  LOGIN_FAILED: 'login:failed',
  LOGIN_LOCKED: 'login:locked',
  LOGOUT: 'logout',
  REFRESH_TOKEN: 'refresh_token',
  PASSWORD_CHANGE: 'password_change',
  PROFILE_UPDATE: 'profile_update',

  // Users (Admin)
  USER_CREATED: 'user:created',
  USER_UPDATED: 'user:updated',
  USER_DELETED: 'user:deleted',
  USER_ACTIVATED: 'user:activated',
  USER_DEACTIVATED: 'user:deactivated',

  // Roles (Admin)
  ROLE_CREATED: 'role:created',
  ROLE_UPDATED: 'role:updated',
  ROLE_DELETED: 'role:deleted',

  // Categories (Admin)
  CATEGORY_CREATED: 'category:created',
  CATEGORY_UPDATED: 'category:updated',
  CATEGORY_DELETED: 'category:deleted',

  // Products (Admin)
  PRODUCT_CREATED: 'product:created',
  PRODUCT_UPDATED: 'product:updated',
  PRODUCT_DELETED: 'product:deleted',

  // Orders
  ORDER_CREATED: 'order:created',
  ORDER_UPDATED: 'order:updated',
  ORDER_CANCELLED: 'order:cancelled',
};

module.exports = { AUDIT_ACTIONS };