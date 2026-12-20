

// ================================================================================
// service.constants: shared constants for the services module
// ================================================================================
const SERVICE_PUBLIC_FIELDS = 'title description image is_active createdAt';
const SERVICE_ACTIVE_FIELDS = 'title description image';
const ALLOWED_UPDATE_FIELDS = ['title', 'description', 'image', 'is_active'];

const SERVICE_AUDIT_ACTIONS = {
  SERVICE_CREATED: 'service:created',
  SERVICE_UPDATED: 'service:updated',
  SERVICE_DELETED: 'service:deleted',
};

const SERVICE_MESSAGES = {
  NOT_FOUND: 'Service introuvable. Vérifiez l\'identifiant fourni',
  ALREADY_EXISTS: 'Ce service existe déjà. Choisissez un autre nom',
  NO_MODIFICATION: 'Aucune modification fournie. Veuillez spécifier au moins un champ à mettre à jour',
  CREATED: (title) => `Création du service "${title}" effectuée avec succès`,
  UPDATED: (title) => `Mise à jour du service "${title}" effectuée avec succès`,
  DELETED: (title) => `Suppression du service "${title}" effectuée avec succès`,
};
// ================================================================================

module.exports = { SERVICE_PUBLIC_FIELDS, SERVICE_ACTIVE_FIELDS, ALLOWED_UPDATE_FIELDS, SERVICE_AUDIT_ACTIONS, SERVICE_MESSAGES };