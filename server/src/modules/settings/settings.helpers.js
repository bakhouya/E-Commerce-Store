

/* ================================================================================ */
/* Helpers for the settings service: branding file handling and change detection. 
/* Kept separate so the service reads as a sequence of steps. */
/* ================================================================================ */
const Settings                      = require('../../models/settings/settings.model');
const { processImage, deleteImage } = require('../../middlewares/upload.middleware');

/* Thin alias over the model's static, so the service doesn't depend on the model's API directly. */
const getOrCreateSettings = () => Settings.getSettings();
/* ================================================================================ */


/* ================================================================================ */
/* Old paths are only collected here, never deleted: the caller removes them once
/* the DB write has succeeded. Fields without an uploaded file are skipped, so
/* existing images stay untouched. Files are processed one at a time, in a fixed order */
/* ================================================================================ */
const applyBrandingFiles = async (files = {}, currentBranding = {}) => {
    const updates = {};
    const toDelete = [];

    for (const field of ['logo', 'favicon', 'banner']) {
        const file = files[field]?.[0];
        if (!file) continue;

        const newPath = await processImage(file, 'settings');
        updates[field] = newPath;

        const oldPath = currentBranding[field];
        if (oldPath) toDelete.push(oldPath);
    }

    return { updates, toDelete };
};
/* ================================================================================ */


/* ================================================================================ */
/* Sequential on purpose: a failure stops at the first bad path instead of firing
/* many deletions at once. Defaults to an empty list so "nothing to delete" is a no-op. */
/* ================================================================================ */
const deleteOldBranding = async (paths = []) => {
  for (const p of paths) {
    await deleteImage(p);
  }
};
/* ================================================================================ */


/* ================================================================================ */
/* Only fields present in `data` are compared, so a partial update never reports
/* untouched fields as changed. Values are compared as JSON strings: simple and
/* fine for plain objects and arrays, but key order matters, so the same object
/* with keys in a different order counts as a change. The "avant"/"après" keys
/* are French because they end up in the audit log. */
/* ================================================================================ */
const computeSettingsChanges = (current, data, brandingUpdates = {}) => {
  const changes = {};

  // 1. Top-level and nested fields (except branding)
  for (const field of ['title', 'description', 'tags', 'contact', 'socialLinks', 'currency', 'shipping', 'maintenance']) {
    const newValue = data[field];
    if (newValue === undefined) continue;

    const currentValue = current[field];

    if (JSON.stringify(currentValue) !== JSON.stringify(newValue)) {
      changes[field] = { avant: currentValue, après: newValue };
    }
  }

  // 2. Branding (from files)
  if (Object.keys(brandingUpdates).length) {
    const currentBranding = current.branding || {};
    const brandingChanges = {};

    for (const [field, newPath] of Object.entries(brandingUpdates)) {
      if (currentBranding[field] !== newPath) {
        brandingChanges[field] = { avant: currentBranding[field], après: newPath };
      }
    }

    if (Object.keys(brandingChanges).length) {
      changes.branding = brandingChanges;
    }
  }

  return changes;
};
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
module.exports = {
  getOrCreateSettings,
  applyBrandingFiles,
  deleteOldBranding,
  computeSettingsChanges,
};
/* ================================================================================ */