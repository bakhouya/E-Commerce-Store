

/* ================================================================================
 * expense.constants: shared constants for the expenses module
 * ================================================================================ */
const EXPENSE_PUBLIC_FIELDS = 'expenseType amount description date payment_method status notes createdAt';
const ALLOWED_UPDATE_FIELDS = ['expenseType', 'amount', 'description', 'date', 'payment_method', 'notes'];

const EXPENSE_AUDIT_ACTIONS = {
  EXPENSE_CREATED       : 'expense:created',
  EXPENSE_UPDATED       : 'expense:updated',
  EXPENSE_CANCELLED     : 'expense:cancelled',
  EXPENSE_DELETED       : 'expense:deleted',
};

const EXPENSE_MESSAGES = {
  NOT_FOUND                 : 'Dépense introuvable. Vérifiez l\'identifiant fourni.',
  EXPENSE_TYPE_NOT_FOUND    : 'Type de dépense introuvable.',
  NO_MODIFICATION           : 'Aucune modification fournie. Veuillez spécifier au moins un champ à mettre à jour.',
  CANNOT_UPDATE_CANCELLED   : 'Cette dépense est annulée et ne peut pas être modifiée.',
  CREATED                   : (desc) => `Dépense "${desc}" créée avec succès.`,
  UPDATED                   : (id) => `Dépense ${id} mise à jour avec succès.`,
  CANCELLED                 : (id) => `Dépense ${id} annulée avec succès.`,
  DELETED                   : (id) => `Dépense ${id} supprimée avec succès.`,
};

module.exports = {
  EXPENSE_PUBLIC_FIELDS,
  ALLOWED_UPDATE_FIELDS,
  EXPENSE_AUDIT_ACTIONS,
  EXPENSE_MESSAGES,
};