

const PRODUCT_PUBLIC_FIELDS  = 'title description details supplier categories images tags has_variant is_active createdAt';
const PRODUCT_ACTIVE_FIELDS  = 'title description images tags';
const ALLOWED_UPDATE_FIELDS  = ['title', 'description', 'details', 'supplier', 'categories', 'tags', 'has_variant', 'is_active'];
const ALLOWED_PUBLIC_VARIANT = 'sku price stock values is_default -product' ;


// ================================================================================
// RESERVED_QUERY_KEYS: query params that are NOT variant attribute filters
// --------------------------------------------------------------------------------
// ?page=1&limit=20&sort=price should not be treated as { values: { name: 'page' } }.
// Add any new global query param here.
// ================================================================================
const RESERVED_QUERY_KEYS = new Set(['page', 'limit', 'search', 'category', 'minPrice', 'maxPrice', 'sort', 'order']);

const PRODUCT_AUDIT_ACTIONS = {
  PRODUCT_CREATED: 'product:created',
  PRODUCT_UPDATED: 'product:updated',
  PRODUCT_DELETED: 'product:deleted',
};

const PRODUCT_MESSAGES = {
  NOT_FOUND: 'Produit introuvable. Vérifiez l\'identifiant fourni.',
  VARIANT_NOT_FOUND: 'Variante introuvable.',
  SKU_EXISTS: 'Ce SKU est déjà utilisé.',
  NO_MODIFICATION: 'Aucune modification fournie. Veuillez spécifier au moins un champ à mettre à jour.',
  IMAGES_MAX: 'Maximum 10 images par produit.',
  CREATED: (title) => `Création du produit "${title}" effectuée avec succès.`,
  UPDATED: (title) => `Mise à jour du produit "${title}" effectuée avec succès.`,
  DELETED: (title) => `Suppression du produit "${title}" effectuée avec succès.`,
};

module.exports = {
  PRODUCT_PUBLIC_FIELDS,
  PRODUCT_ACTIVE_FIELDS,
  ALLOWED_UPDATE_FIELDS,
  ALLOWED_PUBLIC_VARIANT,
  RESERVED_QUERY_KEYS,
  PRODUCT_AUDIT_ACTIONS,
  PRODUCT_MESSAGES,
};