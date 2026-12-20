

/* ================================================================================
 * role.constants: shared constants for the roles module
 * ================================================================================ */
const ROLE_PUBLIC_FIELDS    = 'title slug description is_active createdAt';
const ROLE_ID_FIELDS        = 'title slug description permissions is_system is_active createdAt';
const ROLE_ACTIVE_FIELDS    = 'title slug description';

const ALLOWED_UPDATE_FIELDS = ['title', 'description', 'permissions', 'is_active'];

const ROLE_AUDIT_ACTIONS = {
  ROLE_CREATED      : 'role:created',
  ROLE_UPDATED      : 'role:updated',
  ROLE_DELETED      : 'role:deleted',
  ROLE_ACTIVATED    : 'role:activated',
  ROLE_DEACTIVATED  : 'role:deactivated',
};

const ROLE_MESSAGES = {
  NOT_FOUND             : 'Rôle introuvable. Vérifiez l\'identifiant fourni.',
  ALREADY_EXISTS        : 'Ce rôle existe déjà. Choisissez un autre slug.',
  NO_MODIFICATION       : 'Aucune modification fournie. Veuillez spécifier au moins un champ à mettre à jour.',
  CANNOT_DELETE_SYSTEM  : 'Les rôles système ne peuvent pas être supprimés.',
  CANNOT_UPDATE_SYSTEM  : 'Les rôles système ne peuvent pas être modifiés.',
  SLUG_IMMUTABLE        : 'Le slug du rôle est immuable.',
  PERMISSION_NOT_FOUND  : 'Certaines permissions sont invalides.',
  CREATED               : (title) => `Création du rôle "${title}" effectuée avec succès.`,
  UPDATED               : (title) => `Mise à jour du rôle "${title}" effectuée avec succès.`,
  DELETED               : (title) => `Suppression du rôle "${title}" effectuée avec succès.`,
  ACTIVATED             : (title) => `Rôle "${title}" activé avec succès.`,
  DEACTIVATED           : (title) => `Rôle "${title}" désactivé avec succès.`,
};

module.exports = {
  ROLE_PUBLIC_FIELDS,
  ROLE_ID_FIELDS,
  ROLE_ACTIVE_FIELDS,
  ALLOWED_UPDATE_FIELDS,
  ROLE_AUDIT_ACTIONS,
  ROLE_MESSAGES,
};