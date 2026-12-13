


/* ================================================================================ */
/* settings.constants: shared constants for the settings module                     */
/* Comma-free, space-separated list because it's passed straight to a Mongoose
/* .select(); only fields safe to expose publicly belong here. */
/* ================================================================================ */
const SETTINGS_PUBLIC_FIELDS = 'title description tags branding contact socialLinks currency shipping maintenance updatedAt';
/* ================================================================================ */

/* ================================================================================ */
/* Action keys written to the audit log; kept here so the log and any filters
/* on it share the same strings. */
/* ================================================================================ */
const SETTINGS_AUDIT_ACTIONS = { SETTINGS_UPDATED: 'settings:updated' };
/* ================================================================================ */


/* ================================================================================ */
/* User-facing messages (French on purpose: the end users are French-speaking). */
/* ================================================================================ */
const SETTINGS_MESSAGES = {
  NO_MODIFICATION: 'Aucune modification fournie. Veuillez spécifier au moins un champ à mettre à jour.',
  UPDATED: 'Mise à jour des paramètres effectuée avec succès.',
};
/* ================================================================================ */
 

/* ================================================================================ */
/* ================================================================================ */
module.exports = { SETTINGS_PUBLIC_FIELDS, SETTINGS_AUDIT_ACTIONS, SETTINGS_MESSAGES };
/* ================================================================================ */