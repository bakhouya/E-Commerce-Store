

/* ================================================================================ */
/* supplier.constants: shared constants for the suppliers module
/* ================================================================================ */
const SUPPLIER_PUBLIC_FIELDS = 'name phone address telegram web is_active createdAt';
const SUPPLIER_ACTIVE_FIELDS = 'name';
const ALLOWED_UPDATE_FIELDS = ['name', 'phone', 'address', 'telegram', 'web', 'is_active'];
const SUPPLIER_OPTION_FIELDS = 'name';
/* ================================================================================ */


/* ================================================================================ */
/* Suplliers audit actions
/* ================================================================================ */
const SUPPLIER_AUDIT_ACTIONS = {
  SUPPLIER_CREATED: 'supplier:created',
  SUPPLIER_UPDATED: 'supplier:updated',
  SUPPLIER_DELETED: 'supplier:deleted',
};
/* ================================================================================ */


/* ================================================================================ */
/* Supplier messages actions
/* ================================================================================ */
const SUPPLIER_MESSAGES = {
  NOT_FOUND: 'Fournisseur introuvable. Vérifiez l\'identifiant fourni.',
  ALREADY_EXISTS: 'Ce fournisseur existe déjà. Choisissez un autre nom.',
  NO_MODIFICATION: 'Aucune modification fournie. Veuillez spécifier au moins un champ à mettre à jour.',
  CREATED: (name) => `Création du fournisseur "${name}" effectuée avec succès.`,
  UPDATED: (name) => `Mise à jour du fournisseur "${name}" effectuée avec succès.`,
  DELETED: (name) => `Suppression du fournisseur "${name}" effectuée avec succès.`,
};
/* ================================================================================ */

module.exports = {
  SUPPLIER_PUBLIC_FIELDS,
  SUPPLIER_ACTIVE_FIELDS,
  ALLOWED_UPDATE_FIELDS,
  SUPPLIER_AUDIT_ACTIONS,
  SUPPLIER_MESSAGES,
  SUPPLIER_OPTION_FIELDS,
};