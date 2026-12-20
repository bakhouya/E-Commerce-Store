

const { seedAuth }          = require('./auth.seed');
const { seedCities }        = require('./cities.seed');
const { seedOrderStatuses } = require('./order-statuses.seed');
const { seedSettings }      = require('./settings.seed');
const { seedExpenseTypes }  = require('./expense-types.seed'); 


/* ================================================================================ */
/* runSeeds: run all seeds on startup  */
/* -------------------------------------------------------------------------------- */
/* Centralizes seeding so new seeds can be added in one place. */
/* Each seed is idempotent (safe to run multiple times). */
/* ================================================================================ */
const runSeeds = async () => {
  await seedAuth();
  await seedSettings();
  await seedCities();
  await seedOrderStatuses();
  await seedExpenseTypes();
};
/* ================================================================================ */

module.exports = { runSeeds };