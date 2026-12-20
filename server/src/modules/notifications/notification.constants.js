

const NOTIFICATION_TYPES = {
  ORDER_CREATED: 'order:created',
  ORDER_STATUS_UPDATED: 'order:status_updated',
  ORDER_CANCELLED: 'order:cancelled',
  ORDER_FAILED: 'order:failed',
};

const NOTIFICATION_AUDIENCES = {
  ALL: 'all',
  ROLE_ADMIN: 'role:admin',
  ROLE_RESPONSABLE: 'role:responsable',
  PERMISSION_ORDER_READ: 'permission:order:read',
};

const NOTIFICATION_MESSAGES = {
  NOT_FOUND: 'Notification introuvable.',
  ALREADY_READ: 'Notification déjà lue.',
  READ: 'Notification marquée comme lue.',
  DELETED: 'Notification supprimée.',
};

module.exports = {
  NOTIFICATION_TYPES,
  NOTIFICATION_AUDIENCES,
  NOTIFICATION_MESSAGES,
};