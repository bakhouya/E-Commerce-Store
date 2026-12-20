

/* ================================================================================
 * refund.constants: shared constants for the refunds module
 * ================================================================================ */
const REFUND_PUBLIC_FIELDS      = 'order amount notes created_by status createdAt';
const ALLOWED_UPDATE_FIELDS     = ['amount', 'notes', 'status'];
/* ================================================================================ */


/* ================================================================================ */
/* ================================================================================ */
const REFUND_AUDIT_ACTIONS = {
  REFUND_CREATED    : 'refund:created',
  REFUND_UPDATED    : 'refund:updated',
  REFUND_CANCELLED  : 'refund:cancelled',
  REFUND_DELETED    : 'refund:deleted',
};
/* ================================================================================ */


/* ================================================================================ */
/* ================================================================================ */
const REFUND_MESSAGES = {
  NOT_FOUND                 : 'Remboursement introuvable. Vérifiez l\'identifiant fourni.',
  ORDER_NOT_FOUND           : 'Commande introuvable.',
  NO_MODIFICATION           : 'Aucune modification fournie. Veuillez spécifier au moins un champ à mettre à jour.',
  CANNOT_UPDATE_CANCELLED   : 'Ce remboursement est annulé et ne peut pas être modifié.',
  INVALID_STATUS            : 'Statut invalide. Utilisez "pending", "approved", "refunded" ou "cancelled".',
  CREATED                   : (id) => `Remboursement ${id} créé avec succès.`,
  UPDATED                   : (id) => `Remboursement ${id} mis à jour avec succès.`,
  CANCELLED                 : (id) => `Remboursement ${id} annulé avec succès.`,
  DELETED                   : (id) => `Remboursement ${id} supprimé avec succès.`,
};
/* ================================================================================ */


module.exports = {
  REFUND_PUBLIC_FIELDS,
  ALLOWED_UPDATE_FIELDS,
  REFUND_AUDIT_ACTIONS,
  REFUND_MESSAGES,
};