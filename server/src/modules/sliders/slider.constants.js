


// ================================================================================
// slider.constants: shared constants for the sliders module
// ================================================================================
const SLIDER_PUBLIC_FIELDS = 'title description image link order is_active createdAt';
const SLIDER_ACTIVE_FIELDS = 'title description image link order';
const ALLOWED_UPDATE_FIELDS = ['title', 'description', 'link', 'order', 'is_active'];

const SLIDER_AUDIT_ACTIONS = {
  SLIDER_CREATED: 'slider:created',
  SLIDER_UPDATED: 'slider:updated',
  SLIDER_DELETED: 'slider:deleted',
};

const SLIDER_MESSAGES = {
  NOT_FOUND: 'Slider introuvable. Vérifiez l\'identifiant fourni.',
  IMAGE_REQUIRED: 'L\'image du slider est requise.',
  NO_MODIFICATION: 'Aucune modification fournie. Veuillez spécifier au moins un champ à mettre à jour.',
  CREATED: (title) => `Création du slider "${title}" effectuée avec succès.`,
  UPDATED: (title) => `Mise à jour du slider "${title}" effectuée avec succès.`,
  DELETED: (title) => `Suppression du slider "${title}" effectuée avec succès.`,
};

module.exports = { SLIDER_PUBLIC_FIELDS, SLIDER_ACTIVE_FIELDS, ALLOWED_UPDATE_FIELDS, SLIDER_AUDIT_ACTIONS, SLIDER_MESSAGES };
