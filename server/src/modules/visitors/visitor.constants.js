

/* ================================================================================ */
/* ================================================================================ */
const VISITOR_PUBLIC_FIELDS = 'visitor_id visits_count device first_visit_at last_visit_at';
const VISITOR_FULL_FIELDS   = 'visitor_id visits_count device ip_hash user_agent referrer first_visit_at last_visit_at createdAt';
const VISIT_PUBLIC_FIELDS   = 'visited_at landing_page referrer utm_source utm_medium utm_campaign device';
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const VISITOR_AUDIT_ACTIONS = { VISITOR_TRACKED: 'visitor:tracked' };
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const VISITOR_MESSAGES      = {
  NOT_FOUND             : 'Visiteur introuvable.',
  VISITOR_ID_REQUIRED   : 'Identifiant visiteur requis (x-visitor-id).',
  TRACKED               : 'Visite enregistrée.',
};
/* ================================================================================ */

module.exports = {
  VISITOR_PUBLIC_FIELDS,
  VISITOR_FULL_FIELDS,
  VISIT_PUBLIC_FIELDS,
  VISITOR_AUDIT_ACTIONS,
  VISITOR_MESSAGES,
};