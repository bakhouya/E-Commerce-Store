

const ORDER_PUBLIC_FIELDS = 'tracking_code customer_name phone city address note items subtotal shipping total status payment_method payment_status createdAt';
const ORDER_LIST_FIELDS = 'tracking_code customer_name phone city total status createdAt';

const ALLOWED_UPDATE_FIELDS = ['customer_name', 'phone', 'city', 'address', 'note'];

// ================================================================================
// ALLOWED_TRANSITIONS: state machine for order status
// --------------------------------------------------------------------------------
// Why?
//   - Prevents invalid transitions (e.g. delivered → pending).
//   - Each status has a fixed set of allowed next statuses.
// ================================================================================
const ALLOWED_TRANSITIONS = {
  pending: ['confirmed', 'cancelled', 'failed'],
  confirmed: ['preparing', 'cancelled', 'failed'],
  preparing: ['shipped', 'cancelled', 'failed'],
  shipped: ['out_for_delivery', 'cancelled', 'failed'],
  out_for_delivery: ['delivered', 'failed'],
  delivered: ['returned'],
  failed: ['confirmed', 'preparing', 'shipped', 'out_for_delivery', 'cancelled'],  
  cancelled: [],
  returned: ['refunded'],
  refunded: [],
};

const ORDER_AUDIT_ACTIONS = {
  ORDER_CREATED: 'order:created',
  ORDER_UPDATED: 'order:updated',
  ORDER_STATUS_UPDATED: 'order:status_updated',
  ORDER_CANCELLED: 'order:cancelled',
  ORDER_DELETED: 'order:deleted',
};

const ORDER_MESSAGES = {
  NOT_FOUND: 'Commande introuvable. Vérifiez le code de suivi.',
  EMPTY_CART: 'Votre panier est vide.',
  CITY_NOT_FOUND: 'Ville introuvable.',
  STATUS_NOT_FOUND: 'Statut introuvable.',
  STATUS_IMMUTABLE: 'Impossible de modifier le statut d\'une commande annulée ou livrée.',
  INVALID_STATUS: 'Statut invalide.',
  SAME_STATUS: 'La commande a déjà ce statut.',
  TRANSITION_NOT_ALLOWED: (from, to) => `Transition ${from} → ${to} non autorisée.`,
  CONFLICT: 'Le statut a changé entre-temps. Veuillez réessayer.',
  NO_MODIFICATION: 'Aucune modification fournie. Veuillez spécifier au moins un champ à mettre à jour.',
  CREATED: (code) => `Commande créée avec succès. Code de suivi: ${code}`,
  UPDATED: 'Commande mise à jour avec succès.',
  STATUS_UPDATED: 'Statut mis à jour avec succès.',
  CANCELLED: 'Commande annulée avec succès.',
  DELETED: 'Commande supprimée avec succès.',
};

module.exports = {
  ORDER_PUBLIC_FIELDS,
  ORDER_LIST_FIELDS,
  ALLOWED_UPDATE_FIELDS,
  ALLOWED_TRANSITIONS,
  ORDER_AUDIT_ACTIONS,
  ORDER_MESSAGES,
};