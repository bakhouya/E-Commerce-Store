
/* ================================================================================ */
/* Express router for site settings: public read, permission-guarded write
/* ================================================================================ */
const router                                            = require('express').Router();
const { protect, requirePermission }                    = require('../auth/auth.middleware');
const { cacheMiddleware, invalidateCache }              = require('../../middlewares/cache.middleware');
const validate                                          = require('../../middlewares/validate.middleware');
const { uploadFields }                                  = require('../../middlewares/upload.middleware');
const { createSettingsSchema, updateSettingsSchema }    = require('./settings.validator');
const settingsController                                = require('./settings.controller');
/* ================================================================================ */

/* ================================================================================ */
/* File inputs accepted on write routes; one file per slot so uploads can't pile up.
/* ================================================================================ */
const brandingFields = [
  { name: 'logo', maxCount: 1 },
  { name: 'favicon', maxCount: 1 },
  { name: 'banner', maxCount: 1 },
];
/* ================================================================================ */

/* ================================================================================ */
/* Public on purpose: the frontend needs settings before login. Cached to spare the DB
/* ================================================================================ */
router.get('/', cacheMiddleware('settings'), settingsController.getSettings);
/* ================================================================================ */

/* ================================================================================ */
/* Auth and permission run first so unauthorized users never reach the upload step
/* Cache is invalidated before the controller runs, so it's cleared even if the handler fails midway
/* ================================================================================ */
router.post(
  '/',
  protect,
  requirePermission('settings:update'),
  uploadFields(brandingFields),
  validate(createSettingsSchema),
  invalidateCache(['settings']),
  settingsController.createSettings
);
/* ================================================================================ */


/* ================================================================================ */
/* ================================================================================ */
// Same pipeline as POST but validates against the update schema (partial changes allowed).
router.put(
  '/',
  protect,
  requirePermission('settings:update'),
  uploadFields(brandingFields),
  validate(updateSettingsSchema),
  invalidateCache(['settings']),
  settingsController.updateSettings
);
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
module.exports = router;
/* ================================================================================ */