

const City = require('../../models/settings/city.model');
const ApiError = require('../../utils/ApiError');
const { CITY_PUBLIC_FIELDS, CITY_ACTIVE_FIELDS, ALLOWED_UPDATE_FIELDS, CITY_AUDIT_ACTIONS } = require('./city.constants');
const { getPagination, buildPaginationMeta } = require('../../utils/pagination');
const { findCityOrThrow, CITY_MESSAGES } = require('./city.helpers');
const { logAction } = require('../../utils/auditLog');

// ================================================================================
// getAllCities: paginated list of cities (admin)
// ================================================================================
const getAllCities = async (query = {}) => {
  const { page, limit, skip } = getPagination(query);

  const filter = {};

  if (query.is_active !== undefined) {
    filter.is_active = query.is_active === 'true' || query.is_active === true;
  }

  if (query.search) {
    filter.title = { $regex: query.search, $options: 'i' };
  }

  const [cities, total] = await Promise.all([
    City.find(filter).select(CITY_PUBLIC_FIELDS).sort({ title: 1 }).skip(skip).limit(limit).lean(),
    City.countDocuments(filter),
  ]);

  return { cities, pagination: buildPaginationMeta(total, page, limit) };
};
// ================================================================================


// ================================================================================
// getCityById: fetch a single city (admin)
// ================================================================================
const getCityById = async (cityId) => {

    const city = await City.findOne({ _id: cityId }).select(CITY_PUBLIC_FIELDS).lean();
    if (!city) throw new ApiError(404, CITY_MESSAGES.NOT_FOUND);
    return city;

};
// ================================================================================
  

// ================================================================================
// getActiveCities: public list of active cities (title only)
// ================================================================================
const getActiveCities = async () => {
  return City.find({ is_active: true }).select(CITY_ACTIVE_FIELDS).sort({ title: 1 }).lean();
};
// ================================================================================
 

// ================================================================================
// createCity: admin creates a new city
// ================================================================================
const createCity = async (data, req = null, actor = null) => {

    const { title, is_active } = data;

    const exists = await City.findOne({title: { $regex: `^${title.trim()}$`, $options: 'i' }}).lean();
    if (exists) throw new ApiError(409, CITY_MESSAGES.ALREADY_EXISTS);

    const city = await City.create({ title, is_active: is_active ?? true });

    logAction(CITY_AUDIT_ACTIONS.CITY_CREATED, req, actor, city, CITY_MESSAGES.CREATED(city.title));

    return getCityById(city._id);

};
// ================================================================================


// ================================================================================
// updateCity: admin updates a city
// ================================================================================
const updateCity = async (cityId, data, req = null, actor = null) => {

    const city = await findCityOrThrow(cityId);

    const modifications = {};

    ALLOWED_UPDATE_FIELDS.forEach((field) => {
        if (data[field] !== undefined && data[field] !== city[field]) {
        modifications[field] = { avant: city[field], après: data[field] }; 
        city[field] = data[field];
        }
    });

    if (Object.keys(modifications).length === 0) {
        throw new ApiError(400, CITY_MESSAGES.NO_MODIFICATION);
    }

    await city.save();

    logAction(CITY_AUDIT_ACTIONS.CITY_UPDATED, req, actor, city, CITY_MESSAGES.UPDATED(city.title), { modifications });
    return getCityById(city._id);

};
// ================================================================================



// ================================================================================
// deleteCity: hard delete a city
// --------------------------------------------------------------------------------
// Why hard delete?
//   Cities are small reference data; soft delete adds complexity without value.
//   If a city is referenced by orders, the DB will reject the delete.
// ================================================================================
const deleteCity = async (cityId, req = null, actor = null) => {

    const city = await findCityOrThrow(cityId);
    const target = { _id: city._id, title: city.title };
    await City.deleteOne({ _id: city._id });

    logAction(CITY_AUDIT_ACTIONS.CITY_DELETED, req, actor, target, CITY_MESSAGES.DELETED(target.title));
    return true;

};
// ================================================================================


module.exports = {getAllCities, getCityById, getActiveCities, createCity, updateCity, deleteCity};