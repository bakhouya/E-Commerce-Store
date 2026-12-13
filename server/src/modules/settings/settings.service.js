

/* ================================================================================ */
/* Business logic for the settings singleton: shaping output, handling branding
/* files, detecting changes, and writing the audit trail. */
/* ================================================================================ */
const Settings          = require('../../models/settings/settings.model');
const ApiError          = require('../../utils/ApiError');
const { logAction }     = require('../../utils/auditLog');
const { buildFileUrl }  = require('../../utils/file');

const {
  SETTINGS_AUDIT_ACTIONS,
  SETTINGS_MESSAGES } = require('./settings.constants');
const {
  getOrCreateSettings,
  applyBrandingFiles,
  deleteOldBranding,
  computeSettingsChanges } = require('./settings.helpers');
/* ================================================================================ */



/* ================================================================================ */
/* Turns a DB document into the public response shape. Drops internal fields
/*  (key, __v) and converts stored file paths into full URLs. Accepts plain
/*  objects too, so it works with both lean results and Mongoose documents  */
/* ================================================================================ */
const shapeSettings = (settings) => {
  const obj = settings.toObject ? settings.toObject() : settings;
  const { key: _key, __v, ...rest } = obj;

  if (rest.branding) {
    rest.branding = {
      logo: buildFileUrl(rest.branding.logo),
      favicon: buildFileUrl(rest.branding.favicon),
      banner: buildFileUrl(rest.branding.banner),
    };
  }

  return rest;
};
/* ================================================================================ */

/* ================================================================================ */
/* There is only one settings document, so reads create it on first access
/* instead of returning an empty result. */
/* ================================================================================ */
const getSettings = async () => {
  const settings = await getOrCreateSettings();
  return shapeSettings(settings);
};
/* ================================================================================ */

/* ================================================================================ */
/* Safe to call twice: if settings already exist, nothing is written and the
/*  current settings are returned instead of an error. Missing branding files
/*  are stored as null so the shape is always the same. The audit log is not
/*  awaited, so a logging failure never blocks the request. */
/* ================================================================================ */
const createSettings = async (data, files = {}, req = null, actor = null) => {

    // Check if has one item settings if has return this One
    const existing = await Settings.findOne().lean();
    if (existing) {
        return getSettings();
    }
    // Save storage files in upaload folder
    const { updates } = await applyBrandingFiles(files, {});

    // get the value files to branding keys 
    const branding = {
        logo: updates.logo || null,
        favicon: updates.favicon || null,
        banner: updates.banner || null,
    };

    // Save the data settings 
    const settings = await Settings.create({ ...data, branding });

    // add the auditlog for this action
    logAction(
        SETTINGS_AUDIT_ACTIONS.SETTINGS_UPDATED,
        req,
        actor,
        { _id: settings._id, title: settings.title },
        SETTINGS_MESSAGES.UPDATED
    );
    // return settings
    return getSettings();

};
/* ================================================================================ */

/* ================================================================================ */
/* Order matters here: new files are saved first, the DB is updated next, and
/*  the old files are deleted only after that succeeds. A failed update then
/*  never leaves the settings pointing at a deleted file. A request that
/*  changes nothing is rejected rather than logged as an update. */
/* ================================================================================ */
const updateSettings = async (data, files = {}, req = null, actor = null) => {

  const current = await getOrCreateSettings();

  // Process branding files
  const { updates: brandingUpdates, toDelete } = await applyBrandingFiles(
    files,
    current.branding || {}
  );

  // Compute changes (data + branding)
  const changes = computeSettingsChanges(current, data, brandingUpdates);

  // No change → 400 (or return current without audit)
  if (Object.keys(changes).length === 0) {
    throw new ApiError(400, SETTINGS_MESSAGES.NO_MODIFICATION);
  }

  // Merge branding updates into data
  const merged = { ...data };
  if (Object.keys(brandingUpdates).length) {
    merged.branding = { ...(data.branding || {}), ...brandingUpdates };
  }

  // Apply
  const updated = await Settings.updateSettings(merged);
  if (!updated) {
    throw new ApiError(400, SETTINGS_MESSAGES.NO_MODIFICATION);
  }

  // Delete old branding files
  await deleteOldBranding(toDelete);

  // Audit
  logAction(
    SETTINGS_AUDIT_ACTIONS.SETTINGS_UPDATED,
    req,
    actor,
    { _id: updated._id, title: updated.title },
    SETTINGS_MESSAGES.UPDATED,
    { changes }
  );

  return getSettings();

};
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
module.exports = { getSettings, createSettings, updateSettings };
/* ================================================================================ */