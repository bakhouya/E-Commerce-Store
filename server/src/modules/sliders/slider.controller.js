


const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const sliderService = require('./slider.service');

const getAllSliders = asyncHandler(async (req, res) => {
  const result = await sliderService.getAllSliders(req.query);
  return ApiResponse.success(res, result);
});

const getSliderById = asyncHandler(async (req, res) => {
  const slider = await sliderService.getSliderById(req.params.id);
  return ApiResponse.success(res, { slider });
});

const getActiveSliders = asyncHandler(async (req, res) => {
  const sliders = await sliderService.getActiveSliders();
  return ApiResponse.success(res, { sliders });
});

const createSlider = asyncHandler(async (req, res) => {
  const slider = await sliderService.createSlider(req.body, req.file, req, req.user);
  return ApiResponse.success(res, { slider }, 201, 'Slider créé avec succès.');
});

const updateSlider = asyncHandler(async (req, res) => {
  const slider = await sliderService.updateSlider(req.params.id, req.body, req.file, req, req.user);
  return ApiResponse.success(res, { slider }, 200, 'Slider mis à jour avec succès.');
});

const deleteSlider = asyncHandler(async (req, res) => {
  await sliderService.deleteSlider(req.params.id, req, req.user);
  return ApiResponse.success(res, null, 200, 'Slider supprimé avec succès.');
});

module.exports = {
  getAllSliders,
  getSliderById,
  getActiveSliders,
  createSlider,
  updateSlider,
  deleteSlider,
};

