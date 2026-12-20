

const Service = require('../../models/catalog/service.model');
const ApiError = require('../../utils/ApiError');
const { SERVICE_MESSAGES } = require('./service.constants');

// ================================================================================
// findServiceOrThrow: find a service or throw a 404
// ================================================================================
const findServiceOrThrow = async (serviceId) => {
  const service = await Service.findOne({ _id: serviceId });
  if (!service) {
    throw new ApiError(404, SERVICE_MESSAGES.NOT_FOUND);
  }
  return service;
};
// ================================================================================

module.exports = { findServiceOrThrow };