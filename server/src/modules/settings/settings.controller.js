

/* ================================================================================ */
/* Thin HTTP layer: pulls data off the request, delegates to the service, and
/*  formats the response. Business rules live in the service, not here */
/* ================================================================================ */
const asyncHandler      = require('../../utils/asyncHandler');
const ApiResponse       = require('../../utils/ApiResponse');
const settingsService   = require('./settings.service');
/* ================================================================================ */

/* ================================================================================ */
/* Wrapped in asyncHandler so rejected promises reach the error middleware
/*  instead of leaving the request hanging */
/* ================================================================================ */
const getSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.getSettings();
  return ApiResponse.success(res, { settings });
});
/* ================================================================================ */

/* ================================================================================ */
/* req and req.user are forwarded along with the body and files, presumably so the
/* service can build file URLs and record who made the change in the audit log */
/* ================================================================================ */
const createSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.createSettings(req.body, req.files, req, req.user);
  return ApiResponse.success(res, { settings }, 201, 'Paramètres créés avec succès.');
});
/* ================================================================================ */

/* ================================================================================ */
/* Same inputs as create; the service decides how to merge the changes */
/* ================================================================================ */
const updateSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.updateSettings(req.body, req.files, req, req.user);
  return ApiResponse.success(res, { settings }, 200, 'Paramètres mis à jour avec succès.');
});
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
module.exports = { getSettings, createSettings, updateSettings };
/* ================================================================================ */