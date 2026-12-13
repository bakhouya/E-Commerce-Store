

// ================================================================================
// category.constants: shared constants for the categories module
// ================================================================================
const CATEGORY_PUBLIC_FIELDS  = 'title slug description image is_active createdAt';
const CATEGORY_ACTIVE_FIELDS  = 'title slug description image';
const ALLOWED_UPDATE_FIELDS   = ['title', 'slug', 'description', 'image', 'is_active'];
const CATEGORY_OPTION_FIELDS  = 'title';

const CATEGORY_AUDIT_ACTIONS = {
  CATEGORY_CREATED: 'category:created',
  CATEGORY_UPDATED: 'category:updated',
  CATEGORY_DELETED: 'category:deleted',
};

const CATEGORY_MESSAGES = {
  NOT_FOUND: 'Catégorie introuvable. Vérifiez l\'identifiant fourni.',
  ALREADY_EXISTS: 'Cette catégorie existe déjà. Choisissez un autre nom.',
  SLUG_EXISTS: 'Ce slug est déjà utilisé. Choisissez un autre slug.',
  NO_MODIFICATION: 'Aucune modification fournie. Veuillez spécifier au moins un champ à mettre à jour.',
  CREATED: (title) => `Création de la catégorie "${title}" effectuée avec succès.`,
  UPDATED: (title) => `Mise à jour de la catégorie "${title}" effectuée avec succès.`,
  DELETED: (title) => `Suppression de la catégorie "${title}" effectuée avec succès.`,
};

module.exports = {
  CATEGORY_PUBLIC_FIELDS,
  CATEGORY_ACTIVE_FIELDS,
  ALLOWED_UPDATE_FIELDS,
  CATEGORY_AUDIT_ACTIONS,
  CATEGORY_MESSAGES,
  CATEGORY_OPTION_FIELDS,
};