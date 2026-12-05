


const Slider = require('../../models/catalog/slider.model');
const ApiError = require('../../utils/ApiError');
const { SLIDER_MESSAGES } = require('./slider.constants');

// ================================================================================
// findSliderOrThrow: find a slider or throw a 404
// ================================================================================
const findSliderOrThrow = async (sliderId) => {
  const slider = await Slider.findOne({ _id: sliderId });
  if (!slider) {throw new ApiError(404, SLIDER_MESSAGES.NOT_FOUND);}
  return slider;
};
// ================================================================================

module.exports = { findSliderOrThrow };

