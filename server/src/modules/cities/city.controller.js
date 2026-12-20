

const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const cityService = require('./city.service');

// ================================================================================
// getAllCities: GET /cities
// ================================================================================
const getAllCities = asyncHandler(async (req, res) => {
  const result = await cityService.getAllCities(req.query);
  return ApiResponse.success(res, result);
});
// ================================================================================


// ================================================================================
// getCityById: GET /cities/:id
// ================================================================================
const getCityById = asyncHandler(async (req, res) => {
  const city = await cityService.getCityById(req.params.id);
  return ApiResponse.success(res, { city });
});
// ================================================================================


// ================================================================================
// getActiveCities: GET /cities/active (public)
// ================================================================================
const getActiveCities = asyncHandler(async (req, res) => {
  const cities = await cityService.getActiveCities();
  return ApiResponse.success(res, { cities });
});
// ================================================================================


// ================================================================================
// createCity: POST /cities
// ================================================================================
const createCity = asyncHandler(async (req, res) => {
  const city = await cityService.createCity(req.body, req, req.user);
  return ApiResponse.success(res, { city }, 201, 'Ville créée avec succès.');
});
// ================================================================================


// ================================================================================
// updateCity: PUT /cities/:id
// ================================================================================
const updateCity = asyncHandler(async (req, res) => {
  const city = await cityService.updateCity(req.params.id, req.body, req, req.user);
  return ApiResponse.success(res, { city }, 200, 'Ville mise à jour avec succès.');
});
// ================================================================================


// ================================================================================
// deleteCity: DELETE /cities/:id
// ================================================================================
const deleteCity = asyncHandler(async (req, res) => {
  await cityService.deleteCity(req.params.id, req, req.user);
  return ApiResponse.success(res, null, 200, 'Ville supprimée avec succès.');
});
// ================================================================================
 

module.exports = {getAllCities, getCityById, getActiveCities, createCity, updateCity, deleteCity};