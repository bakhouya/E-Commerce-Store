
const asyncHandler      = require('../../utils/asyncHandler');
const ApiResponse       = require('../../utils/ApiResponse');
const offerService      = require('./offer.service');

const getAllOffers = asyncHandler(async (req, res) => {
  const result = await offerService.getAllOffers(req.query);
  return ApiResponse.success(res, result);
});

const getOfferById = asyncHandler(async (req, res) => {
  const offer = await offerService.getOfferById(req.params.id);
  return ApiResponse.success(res, { offer });
});

const getActiveOffers = asyncHandler(async (req, res) => {
  const offers = await offerService.getActiveOffers();
  return ApiResponse.success(res, { offers });
});

const getActiveOfferById = asyncHandler(async (req, res) => {
  const offer = await offerService.getActiveOfferById(req.params.id);
  return ApiResponse.success(res, { offer });
});

const getActiveOffersByProduct = asyncHandler(async (req, res) => {
  const offers = await offerService.getActiveOffersByProduct(req.params.productId);
  return ApiResponse.success(res, { offers });
});

const createOffer = asyncHandler(async (req, res) => {
  const offer = await offerService.createOffer(req.body, req, req.user);
  return ApiResponse.success(res, { offer }, 201, 'Offre créée avec succès.');
});

const updateOffer = asyncHandler(async (req, res) => {
  const offer = await offerService.updateOffer(req.params.id, req.body, req, req.user);
  return ApiResponse.success(res, { offer }, 200, 'Offre mise à jour avec succès.');
});

const deleteOffer = asyncHandler(async (req, res) => {
  await offerService.deleteOffer(req.params.id, req, req.user);
  return ApiResponse.success(res, null, 200, 'Offre supprimée avec succès.');
});

module.exports = {
  getAllOffers,
  getOfferById,
  getActiveOffers,
  getActiveOfferById,
  getActiveOffersByProduct,
  createOffer,
  updateOffer,
  deleteOffer,
};