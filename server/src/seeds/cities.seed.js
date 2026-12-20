


const City = require('../models/settings/city.model');
const logger = require('../config/logger');


// ================================================================================
// MOROCCAN_CITIES: full list of Moroccan cities
// --------------------------------------------------------------------------------
// Why?
//   - Provides a ready-to-use list of cities for addresses and shipping.
//   - Seeded automatically on startup if the cities collection is empty.
// ================================================================================
const MOROCCAN_CITIES = [
  'Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tanger', 'Agadir', 'Meknès',
  'Oujda', 'Kénitra', 'Tétouan', 'Salé', 'Temara', 'Safi', 'Mohammedia',
  'Khouribga', 'Béni Mellal', 'El Jadida', 'Taza', 'Nador', 'Settat',
  'Berrechid', 'Khemisset', 'Inezgane', 'Ksar El Kebir', 'Larache',
  'Guelmim', 'Dakhla', 'Laâyoune', 'Essaouira', 'Ouarzazate', 'Errachidia',
  'Oued Zem', 'Fkih Ben Salah', 'Taourirt', 'Berkane', 'Sidi Slimane',
  'Sidi Kacem', 'Youssoufia', 'Ait Melloul', 'Taroudant', 'Oulad Teima',
  'Tan-Tan', 'Ouezzane', 'M’diq', 'Fnideq', 'Azrou', 'Khenifra', 'Sefrou',
  'Tiznit', 'Tiflet', 'Souk El Arbaa', 'Aïn Harrouda', 'Bouskoura',
  'Deroua', 'Had Soualem', 'El Kelaa des Sraghna', 'Sidi Yahya El Gharb',
  'Sidi Taibi', 'Sidi Allal El Bahraoui', 'Sidi Bouknadel', 'Sidi Bennour',
  'Sidi Bouzid', 'Sidi Hajjaj', 'Sidi Rahal', 'Sidi Smail', 'Sidi Yahya',
  'Sidi Zouine', 'Skhour Rhamna', 'Skhirat', 'Soualem', 'Tahla', 'Taliouine',
  'Talsint', 'Tamanar', 'Tamaris', 'Tameslouht', 'Tamgrout', 'Tanalt',
  'Tanourdi', 'Taounate', 'Tassa', 'Tata', 'Tazarine', 'Taznakht', 'Telouet',
  'Tendrara', 'Thar Es-Souk', 'Tichla', 'Tidjikja', 'Tifariti', 'Tighassaline',
  'Tilouguite', 'Timahdite', 'Timoulilt', 'Tinjdad', 'Tinghir', 'Tirou',
  'Tissa', 'Tit Mellil', 'Tiztoutine', 'Tlat Loulad', 'Tmourghout',
  'Tnine Sidi El Yamani', 'Touama', 'Touissit', 'Tounfite', 'Toundoute',
  'Tzigane', 'Zagora', 'Zaida', 'Zaio', 'Zawiat Cheikh', 'Zemamra',
  'Zerkten', 'Zirara', 'Zrarda',
];
// ================================================================================
 

// ================================================================================
// seedCities: insert Moroccan cities if the collection is empty
// --------------------------------------------------------------------------------
// Why?
//  Runs automatically on startup so the app has a usable list of cities.
//  Idempotent: does nothing if cities already exist.
// ================================================================================
const seedCities = async () => {
  const count = await City.estimatedDocumentCount();
  if (count > 0) {
    logger.info({ count }, 'Cities already seeded');
    return;
  }

  const uniqueCities = [...new Set(MOROCCAN_CITIES)].sort();
  const docs = uniqueCities.map((title) => ({ title, is_active: true }));

  await City.insertMany(docs);
  logger.info({ count: docs.length }, 'Moroccan cities seeded');
};
// ================================================================================

module.exports = { seedCities, MOROCCAN_CITIES };