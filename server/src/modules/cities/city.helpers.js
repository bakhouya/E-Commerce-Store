

const City = require('../../models/settings/city.model');
const ApiError = require('../../utils/ApiError');

// ================================================================================
// CITY_MESSAGES: centralized messages for errors and audit logs
// --------------------------------------------------------------------------------
// Why?
//   Avoids duplicating messages in service and helpers.
//   Keeps French wording consistent across the module.
// ================================================================================
const CITY_MESSAGES = {
  // Errors
  NOT_FOUND: 'Ville introuvable. Vérifiez l\'identifiant fourni.',
  ALREADY_EXISTS: 'Cette ville existe déjà. Choisissez un autre nom.',
  NO_MODIFICATION: 'Aucune modification fournie. Veuillez spécifier au moins un champ à mettre à jour.',

  // Audit log (success)
  CREATED: (title) => `Création de la ville "${title}" effectuée avec succès.`,
  UPDATED: (title) => `Mise à jour de la ville "${title}" effectuée avec succès.`,
  DELETED: (title) => `Suppression de la ville "${title}" effectuée avec succès.`,
};
// ================================================================================




// ================================================================================
// findCityOrThrow: find a city or throw a 404
// ================================================================================
const findCityOrThrow = async (cityId) => {
    const city = await City.findOne({ _id: cityId });
    if (!city) {throw new ApiError(404, CITY_MESSAGES.NOT_FOUND);}
    return city;
};
// ================================================================================
  


module.exports = { findCityOrThrow, CITY_MESSAGES };