

// ================================================================================
// user.constants: shared constants for the users module
// --------------------------------------------------------------------------------
// Why?
//   - Avoid magic strings and keep field lists in one place.
// ================================================================================
const USER_PUBLIC_FIELDS = 'username email full_name phone avatar is_active is_superuser last_login createdAt';
const USER_LIST_FIELDS = 'full_name phone';
const ALLOWED_UPDATE_FIELDS = ['full_name', 'phone', 'avatar', 'email', 'is_active'];

// ================================================================================
// USER_AUDIT_ACTIONS: specific audit actions for user management
// --------------------------------------------------------------------------------
// Why?
//   - The generic AUDIT_ACTIONS already covers these, but grouping them here
//     makes the users module self-contained and easier to extend.
// ================================================================================
const USER_AUDIT_ACTIONS = {
  USER_CREATED: 'user:created',
  USER_UPDATED: 'user:updated',
  USER_DELETED: 'user:deleted',
  USER_RESTORED: 'user:restored',
  USER_HARD_DELETED: 'user:hard_deleted',
};

module.exports = {
  USER_PUBLIC_FIELDS,
  USER_LIST_FIELDS,
  ALLOWED_UPDATE_FIELDS,
  USER_AUDIT_ACTIONS,
};
