

const OFFER_PUBLIC_FIELDS = 'title description image start_date end_date percentage products is_active createdAt';
const OFFER_ACTIVE_FIELDS = 'title description image start_date end_date percentage products';
const ALLOWED_UPDATE_FIELDS = ['title', 'description', 'image', 'start_date', 'end_date', 'percentage', 'products', 'is_active'];

const OFFER_AUDIT_ACTIONS = {
  OFFER_CREATED: 'offer:created',
  OFFER_UPDATED: 'offer:updated',
  OFFER_DELETED: 'offer:deleted',
};

const OFFER_MESSAGES = {
  NOT_FOUND: 'Offre introuvable. Vérifiez l\'identifiant fourni.',
  NO_MODIFICATION: 'Aucune modification fournie. Veuillez spécifier au moins un champ à mettre à jour.',
  INVALID_DATES: 'La date de fin doit être après la date de début.',
  INVALID_PRODUCTS: 'Une offre doit contenir au moins un produit valide.',
  CREATED: (title) => `Création de l'offre "${title}" effectuée avec succès.`,
  UPDATED: (title) => `Mise à jour de l'offre "${title}" effectuée avec succès.`,
  DELETED: (title) => `Suppression de l'offre "${title}" effectuée avec succès.`,
};

module.exports = {
  OFFER_PUBLIC_FIELDS,
  OFFER_ACTIVE_FIELDS,
  ALLOWED_UPDATE_FIELDS,
  OFFER_AUDIT_ACTIONS,
  OFFER_MESSAGES,
};