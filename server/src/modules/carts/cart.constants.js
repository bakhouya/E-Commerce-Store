

const CART_PUBLIC_FIELDS = 'items is_active createdAt';
const CART_AUDIT_ACTIONS = {
  CART_ITEM_ADDED: 'cart:item_added',
  CART_ITEM_UPDATED: 'cart:item_updated',
  CART_ITEM_REMOVED: 'cart:item_removed',
  CART_CLEARED: 'cart:cleared',
  CART_MERGED: 'cart:merged',
};
const CART_MESSAGES = {
  NOT_FOUND: 'Panier introuvable.',
  ITEM_NOT_FOUND: 'Article introuvable dans le panier.',
  VARIANT_NOT_FOUND: 'Variante introuvable.',
  PRODUCT_NOT_FOUND: 'Produit introuvable.',
  OUT_OF_STOCK: 'Stock insuffisant pour ce produit.',
  INVALID_QUANTITY: 'La quantité doit être au moins 1.',
  EMPTY_CART: 'Le panier est vide.',
  ADDED: 'Article ajouté au panier.',
  UPDATED: 'Quantité mise à jour.',
  REMOVED: 'Article retiré du panier.',
  CLEARED: 'Panier vidé.',
  MERGED: 'Panier fusionné.',
};

module.exports = { CART_PUBLIC_FIELDS, CART_AUDIT_ACTIONS, CART_MESSAGES };