


const asyncHandler          = require('../../utils/asyncHandler');
const ApiResponse           = require('../../utils/ApiResponse');
const visitorService        = require('./visitor.service');


/* ================================================================================ */
/* trackVisit: POST /visitors/track (public)
/* ================================================================================ */
const trackVisit = asyncHandler(async (req, res) => {
  const result = await visitorService.trackVisit(req, req.body);
  return ApiResponse.success(res, { visitor_id: result.visitor.visitor_id, is_new_visit: result.isNewVisit }, 200, 'Visite enregistrée.');
});
/* ================================================================================ */

// ================================================================================ */
// getAllVisitors: GET /visitors (admin)
// ================================================================================ */
const getAllVisitors = asyncHandler(async (req, res) => {
  const result = await visitorService.getAllVisitors(req.query);
  return ApiResponse.success(res, result);
});
/* ================================================================================ */

/* ================================================================================ */
/* getVisitorById: GET /visitors/:id (admin)
/* ================================================================================ */
const getVisitorById = asyncHandler(async (req, res) => {
  const visitor = await visitorService.getVisitorById(req.params.id);
  return ApiResponse.success(res, { visitor });
});
/* ================================================================================ */

/* ================================================================================ */
/* getVisitorStats: GET /visitors/stats (admin)
/* ================================================================================ */
const getVisitorStats = asyncHandler(async (req, res) => {
  const days = Number(req.query.days) || 7;
  const stats = await visitorService.getVisitorStats(days);
  return ApiResponse.success(res, stats);
});
/* ================================================================================ */

module.exports = { trackVisit, getAllVisitors, getVisitorById, getVisitorStats };