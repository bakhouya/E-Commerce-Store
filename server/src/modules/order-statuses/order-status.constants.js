
// ================================================================================
// orderStatus.constants: shared constants for the order statuses module
// ================================================================================
const ORDER_STATUS_PUBLIC_FIELDS    = 'title code description color is_active createdAt';
const ORDER_STATUS_ACTIVE_FIELDS    = 'title code color';
const ALLOWED_UPDATE_FIELDS         = ['title', 'description', 'color', 'is_active'];  

const ORDER_STATUS_AUDIT_ACTIONS = {
  ORDER_STATUS_CREATED: 'order-status:created',
  ORDER_STATUS_UPDATED: 'order-status:updated',
  ORDER_STATUS_DELETED: 'order-status:deleted',
};

const ORDER_STATUS_MESSAGES = {
  NOT_FOUND: 'Statut de commande introuvable. Vérifiez l\'identifiant fourni.',
  ALREADY_EXISTS: 'Ce statut existe déjà. Choisissez un autre code ou titre.',
  CODE_IMMUTABLE: 'Le code du statut est immuable et ne peut pas être modifié.',
  NO_MODIFICATION: 'Aucune modification fournie. Veuillez spécifier au moins un champ à mettre à jour.',
  CREATED: (title) => `Création du statut "${title}" effectuée avec succès.`,
  UPDATED: (title) => `Mise à jour du statut "${title}" effectuée avec succès.`,
  DELETED: (title) => `Suppression du statut "${title}" effectuée avec succès.`,
};

module.exports = {
  ORDER_STATUS_PUBLIC_FIELDS,
  ORDER_STATUS_ACTIVE_FIELDS,
  ALLOWED_UPDATE_FIELDS,
  ORDER_STATUS_AUDIT_ACTIONS,
  ORDER_STATUS_MESSAGES,
};