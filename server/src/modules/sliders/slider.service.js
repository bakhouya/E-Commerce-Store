

const Slider = require('../../models/catalog/slider.model');
const ApiError = require('../../utils/ApiError');
const { SLIDER_PUBLIC_FIELDS, SLIDER_ACTIVE_FIELDS, ALLOWED_UPDATE_FIELDS, SLIDER_AUDIT_ACTIONS, SLIDER_MESSAGES} = require('./slider.constants');
const { getPagination, buildPaginationMeta } = require('../../utils/pagination');
const { findSliderOrThrow } = require('./slider.helpers');
const { logAction } = require('../../utils/auditLog');
const { applyChanges } = require('../../utils/applyChanges');
const { processImage, deleteImage } = require('../../middlewares/upload.middleware');
const { buildFileUrl } = require('../../utils/file');

// ================================================================================
// getAllSliders: paginated list of sliders (admin)
// ================================================================================
const getAllSliders = async (query = {}) => {

  const { page, limit, skip } = getPagination(query);
  const filter = {};

  if (query.is_active !== undefined) {
    filter.is_active = query.is_active === 'true' || query.is_active === true;
  }

  if (query.search) {
    filter.title = { $regex: query.search, $options: 'i' };
  }

  const [sliders, total] = await Promise.all([
    Slider.find(filter).select(SLIDER_PUBLIC_FIELDS).sort({ order: 1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    Slider.countDocuments(filter),
  ]);

  return {
    sliders: sliders.map((s) => ({ ...s, image: buildFileUrl(s.image) })),
    pagination: buildPaginationMeta(total, page, limit),
  };

};
// ================================================================================

// ================================================================================
// getSliderById: fetch a single slider (admin)
// ================================================================================
const getSliderById = async (sliderId) => {

  const slider = await Slider.findOne({ _id: sliderId }).select(SLIDER_PUBLIC_FIELDS).lean();
  if (!slider) throw new ApiError(404, SLIDER_MESSAGES.NOT_FOUND);
  return { ...slider, image: buildFileUrl(slider.image) };

};
// ================================================================================

// ================================================================================
// getActiveSliders: public list of active sliders (no pagination)
// ================================================================================
const getActiveSliders = async (limit = 10) => {

  const sliders = await Slider.find({ is_active: true }).select(SLIDER_ACTIVE_FIELDS).sort({ order: 1, createdAt: -1 }).limit(limit).lean();
  return sliders.map((s) => ({ ...s, image: buildFileUrl(s.image) }));

};
// ================================================================================

// ================================================================================
// createSlider: admin creates a new slider (image required)
// ================================================================================
const createSlider = async (data, file = null, req = null, actor = null) => {

  if (!file) {throw new ApiError(400, SLIDER_MESSAGES.IMAGE_REQUIRED);}
  const { title, description, link, order, is_active } = data;
  const imagePath = await processImage(file, 'sliders');

  let slider;
  try {
    slider = await Slider.create({ title, description, image: imagePath, link, order: order ?? 0, is_active: is_active ?? true });
  } catch (err) {
    await deleteImage(imagePath);
    throw err;
  }

  logAction( SLIDER_AUDIT_ACTIONS.SLIDER_CREATED, req, actor, slider, SLIDER_MESSAGES.CREATED(slider.title) );
  return getSliderById(slider._id);

};
// ================================================================================

// ================================================================================
// updateSlider: admin updates a slider
// --------------------------------------------------------------------------------
// Image handling:
//  file (multipart) → processImage + replace
//  data.image === null → remove
//  data.image (string) → replace
//  neither → keep the old image
// ================================================================================
const updateSlider = async (sliderId, data, file = null, req = null, actor = null) => {

  const slider = await findSliderOrThrow(sliderId);
  const oldImage = slider.image;
  const modifications = applyChanges(slider, data, ALLOWED_UPDATE_FIELDS);

  let newImagePath = null;

  if (file) {
    newImagePath = await processImage(file, 'sliders');
    slider.image = newImagePath;
    modifications.image = { avant: oldImage, après: newImagePath };
  } else if (data.image === null && oldImage) {
    throw new ApiError(400, SLIDER_MESSAGES.IMAGE_REQUIRED);
  } else if (data.image !== undefined && data.image !== slider.image) {
    slider.image = data.image;
    modifications.image = { avant: oldImage, après: data.image };
  }

  if (!Object.keys(modifications).length) {
    throw new ApiError(400, SLIDER_MESSAGES.NO_MODIFICATION);
  }

  try {
    await slider.save();
  } catch (err) {
    if (newImagePath) await deleteImage(newImagePath);
    throw err;
  }

  if (newImagePath && oldImage) await deleteImage(oldImage);

  logAction( SLIDER_AUDIT_ACTIONS.SLIDER_UPDATED, req, actor, slider, SLIDER_MESSAGES.UPDATED(slider.title), { modifications });
  return getSliderById(slider._id);

};
// ================================================================================

// ================================================================================
// deleteSlider: hard delete a slider (and its image)
// ================================================================================
const deleteSlider = async (sliderId, req = null, actor = null) => {
  const slider = await findSliderOrThrow(sliderId);

  const target = { _id: slider._id, title: slider.title };

  await Slider.deleteOne({ _id: slider._id });

  if (slider.image) await deleteImage(slider.image);

  logAction( SLIDER_AUDIT_ACTIONS.SLIDER_DELETED, req, actor, target, SLIDER_MESSAGES.DELETED(target.title));

  return true ;

};
// ================================================================================
 

module.exports = { getAllSliders, getSliderById, getActiveSliders, createSlider, updateSlider, deleteSlider };