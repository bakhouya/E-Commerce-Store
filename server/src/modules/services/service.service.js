

// ================================================================================
// ================================================================================
const Service   = require('../../models/catalog/service.model');
const ApiError  = require('../../utils/ApiError');
const { SERVICE_PUBLIC_FIELDS, SERVICE_ACTIVE_FIELDS, ALLOWED_UPDATE_FIELDS, SERVICE_AUDIT_ACTIONS, SERVICE_MESSAGES } = require('./service.constants');
const { getPagination, buildPaginationMeta } = require('../../utils/pagination');
const { findServiceOrThrow } = require('./service.helpers');
const { logAction } = require('../../utils/auditLog');
const { processImage, deleteImage } = require('../../middlewares/upload.middleware');
const { buildFileUrl } = require('../../utils/file');
const { applyChanges } = require('../../utils/applyChanges');
// ================================================================================


// ================================================================================
// handleDuplicate: translate E11000 to a 409 ApiError
// ================================================================================
const handleDuplicate = (err) => {
  if (err?.code === 11000) throw new ApiError(409, SERVICE_MESSAGES.ALREADY_EXISTS);
  throw err;
};
// ================================================================================


// ================================================================================
// getAllServices: paginated list of services (admin)
// ================================================================================
const getAllServices = async (query = {}) => {
  const { page, limit, skip } = getPagination(query);

  const filter = {};

  if (query.is_active !== undefined) {
    filter.is_active = query.is_active === 'true' || query.is_active === true;
  }

  if (query.search) {
    filter.title = { $regex: query.search, $options: 'i' };
  }

  const [services, total] = await Promise.all([
    Service.find(filter).select(SERVICE_PUBLIC_FIELDS).sort({ title: 1 }).skip(skip).limit(limit).lean(),
    Service.countDocuments(filter),
  ]);

  return {
    services: services.map((s) => ({ ...s, image: buildFileUrl(s.image) })),
    pagination: buildPaginationMeta(total, page, limit),
  };
};
// ================================================================================

// ================================================================================
// getServiceById: fetch a single service (admin)
// ================================================================================
const getServiceById = async (serviceId) => {

  const service = await Service.findOne({ _id: serviceId }).select(SERVICE_PUBLIC_FIELDS).lean();
  if (!service) throw new ApiError(404, SERVICE_MESSAGES.NOT_FOUND);
  return { ...service, image: buildFileUrl(service.image) };

};
// ================================================================================



// ================================================================================
// getActiveServices: public list of active services (no pagination)
// ================================================================================
const getActiveServices = async () => {

  const services = await Service.find({ is_active: true }).select(SERVICE_ACTIVE_FIELDS).sort({ title: 1 }).lean();
  return services.map((s) => ({ ...s, image: buildFileUrl(s.image) }));

};
// ================================================================================



// ================================================================================
// createService: admin creates a new service (image uploaded via Multer)
// ================================================================================
const createService = async (data, file = null, req = null, actor = null) => {

    const { title, description, is_active } = data;

    const exists = await Service.findByTitle(title);
    if (exists) throw new ApiError(409, SERVICE_MESSAGES.ALREADY_EXISTS);

    const imagePath = await processImage(file, 'services');

    let service;
    try {
      service = await Service.create({ title, description, image: imagePath, is_active: is_active ?? true });
    } catch (err) {
      await deleteImage(imagePath);
      handleDuplicate(err);
    }

    logAction( SERVICE_AUDIT_ACTIONS.SERVICE_CREATED, req, actor, service, SERVICE_MESSAGES.CREATED(service.title) );

    return getServiceById(service._id);

};
// ================================================================================



// ================================================================================
// updateService: admin updates a service (optionally replaces the image)
// ================================================================================
const updateService = async (serviceId, data, file = null, req = null, actor = null) => {

    const service = await findServiceOrThrow(serviceId);
    const oldImage = service.image;

    const modifications = applyChanges(service, data, ALLOWED_UPDATE_FIELDS);

    let newImagePath = null;

    if (file) {
      newImagePath = await processImage(file, 'services');
      service.image = newImagePath;
      modifications.image = { avant: oldImage, après: newImagePath };
    } else if (data.image === null && oldImage) {

      service.image = null;
      modifications.image = { avant: oldImage, après: null };
      await deleteImage(oldImage);
    } else if (data.image !== undefined && data.image !== service.image) {

      service.image = data.image;
      modifications.image = { avant: oldImage, après: data.image };
    }

    if (!Object.keys(modifications).length) {
      throw new ApiError(400, SERVICE_MESSAGES.NO_MODIFICATION);
    }

    try {
      await service.save();
    } catch (err) {
      if (newImagePath) await deleteImage(newImagePath);
      handleDuplicate(err);
    }

    if (newImagePath && oldImage) await deleteImage(oldImage);

    logAction( SERVICE_AUDIT_ACTIONS.SERVICE_UPDATED, req, actor, service, SERVICE_MESSAGES.UPDATED(service.title), { modifications });

    return getServiceById(service._id);

};
// ================================================================================
  

// ================================================================================
// deleteService: hard delete a service (and its image)
// ================================================================================
const deleteService = async (serviceId, req = null, actor = null) => {

    const service = await findServiceOrThrow(serviceId);

    const target = { _id: service._id, title: service.title };

    await Service.deleteOne({ _id: service._id });

    if (service.image) await deleteImage(service.image);

    logAction( SERVICE_AUDIT_ACTIONS.SERVICE_DELETED, req, actor, target, SERVICE_MESSAGES.DELETED(target.title));
    return true ;

};
// ================================================================================


module.exports = { getAllServices, getServiceById, getActiveServices, createService, updateService, deleteService };