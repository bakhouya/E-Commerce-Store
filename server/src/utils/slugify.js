

/* ================================================================================
 * slugify: build a URL-friendly slug from a text
 * --------------------------------------------------------------------------------
 * Why?
 *   - Slugs are used as stable identifiers in URLs and code.
 *   - They must be lowercase, hyphen-separated, and accent-free.
 * How it works?
 *   1. Normalize the string (NFD) and remove diacritics (accents).
 *   2. Lowercase the text.
 *   3. Replace non-alphanumeric characters with hyphens.
 *   4. Trim leading and trailing hyphens.
 * Example:
 *   slugify("Électronique & Accessoires") → "electronique-accessoires"
 *   slugify("  Produit   Test  ")         → "produit-test"
 * ================================================================================ */
const slugify = (text) => String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

module.exports = { slugify };