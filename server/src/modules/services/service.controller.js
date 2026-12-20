

const asyncHandler    = require('../../utils/asyncHandler');
const ApiResponse     = require('../../utils/ApiResponse');
const serviceService  = require('./service.service');

const getAllServices = asyncHandler(async (req, res) => {
  const result = await serviceService.getAllServices(req.query);
  return ApiResponse.success(res, result);
});

const getServiceById = asyncHandler(async (req, res) => {
  const service = await serviceService.getServiceById(req.params.id);
  return ApiResponse.success(res, { service });
});

const getActiveServices = asyncHandler(async (req, res) => {
  const services = await serviceService.getActiveServices();
  return ApiResponse.success(res, { services });
});

const createService = asyncHandler(async (req, res) => {
  const service = await serviceService.createService(req.body, req.file, req, req.user);
  return ApiResponse.success(res, { service }, 201, 'Service créé avec succès.');
});

const updateService = asyncHandler(async (req, res) => {
  const service = await serviceService.updateService(req.params.id, req.body, req.file, req, req.user);
  return ApiResponse.success(res, { service }, 200, 'Service mis à jour avec succès.');
});

const deleteService = asyncHandler(async (req, res) => {
  await serviceService.deleteService(req.params.id, req, req.user);
  return ApiResponse.success(res, null, 200, 'Service supprimé avec succès.');
});

module.exports = { getAllServices, getServiceById, getActiveServices, createService, updateService, deleteService};

