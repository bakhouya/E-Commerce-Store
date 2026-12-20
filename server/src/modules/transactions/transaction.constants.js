

// ================================================================================
// transaction.constants: shared constants for the transactions module
// ================================================================================
const TRANSACTION_PUBLIC_FIELDS = 'type source debit credit description reference referenceModel date created_by status payment_method notes createdAt';
const ALLOWED_UPDATE_FIELDS     = ['description', 'notes', 'status', 'payment_method'];
/* ================================================================================ */


/* ================================================================================ */
/* ================================================================================ */
const TRANSACTION_AUDIT_ACTIONS = {
  TRANSACTION_CREATED     : 'transaction:created',
  TRANSACTION_UPDATED     : 'transaction:updated',
  TRANSACTION_CANCELLED   : 'transaction:cancelled',
  TRANSACTION_DELETED     : 'transaction:deleted',
};
/* ================================================================================ */


/* ================================================================================ */
/* ================================================================================ */
const TRANSACTION_MESSAGES = {
  NOT_FOUND           : 'Transaction introuvable. Vérifiez l\'identifiant fourni.',
  ALREADY_EXISTS      : 'Cette transaction existe déjà.',
  NO_MODIFICATION     : 'Aucune modification fournie. Veuillez spécifier au moins un champ à mettre à jour.',
  CANNOT_UPDATE_SYSTEM: 'Les transactions système ne peuvent pas être modifiées.',
  CANNOT_DELETE_SYSTEM: 'Les transactions système ne peuvent pas être supprimées.',
  CREATED             : (desc) => `Transaction "${desc}" créée avec succès.`,
  UPDATED             : (id) => `Transaction ${id} mise à jour avec succès.`,
  CANCELLED           : (id) => `Transaction ${id} annulée avec succès.`,
  DELETED             : (id) => `Transaction ${id} supprimée avec succès.`,
};
/* ================================================================================ */


module.exports = {
  TRANSACTION_PUBLIC_FIELDS,
  ALLOWED_UPDATE_FIELDS,
  TRANSACTION_AUDIT_ACTIONS,
  TRANSACTION_MESSAGES,
};