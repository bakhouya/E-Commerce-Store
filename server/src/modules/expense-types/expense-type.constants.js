


/* ================================================================================ */
/* ================================================================================ */
const EXPENSE_TYPE_PUBLIC_FIELDS    = 'title code description image is_system is_active createdAt';
const EXPENSE_TYPE_ACTIVE_FIELDS    = 'title description image';
const ALLOWED_UPDATE_FIELDS         = ['title', 'description', 'image', 'is_active'];
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const EXPENSE_TYPE_AUDIT_ACTIONS = {
    EXPENSE_TYPE_CREATED: 'expense-type:created',
    EXPENSE_TYPE_UPDATED: 'expense-type:updated',
};
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const EXPENSE_TYPE_MESSAGES = {
    NOT_FOUND         : 'Type de dépense introuvable',
    ALREADY_EXISTS    : 'Ce code est déjà utilisé',
    NO_MODIFICATION   : 'Aucune modification fournie',
    CREATED           : (title) => `Type de dépense "${title}" créé avec succès`,
    UPDATED           : (title) => `Type de dépense "${title}" mis à jour avec succès`,
};
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
module.exports = {
    EXPENSE_TYPE_PUBLIC_FIELDS,
    EXPENSE_TYPE_ACTIVE_FIELDS,
    ALLOWED_UPDATE_FIELDS,
    EXPENSE_TYPE_AUDIT_ACTIONS,
    EXPENSE_TYPE_MESSAGES,
};
/* ================================================================================ */
