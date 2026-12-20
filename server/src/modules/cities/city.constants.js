


// ================================================================================
// city.constants: shared constants for the cities module
// --------------------------------------------------------------------------------
// Why?
//   - Avoid magic strings and keep field lists in one place.
// ================================================================================
const CITY_PUBLIC_FIELDS    = 'title is_active createdAt' ;
const CITY_ACTIVE_FIELDS    = 'title' ;
const ALLOWED_UPDATE_FIELDS = ['title', 'is_active'] ;
// ================================================================================


// ================================================================================
// CITY_AUDIT_ACTIONS: specific audit actions for city management
// ================================================================================
const CITY_AUDIT_ACTIONS = {
  CITY_CREATED: 'city:created',
  CITY_UPDATED: 'city:updated',
  CITY_DELETED: 'city:deleted',
};
// ================================================================================


module.exports = {CITY_PUBLIC_FIELDS, CITY_ACTIVE_FIELDS, ALLOWED_UPDATE_FIELDS, CITY_AUDIT_ACTIONS};