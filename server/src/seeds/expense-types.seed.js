

const ExpenseType   = require('../models/finance/expense-type.model');
const logger        = require('../config/logger');


// ================================================================================
// EXPENSE_TYPES: predefined expense types (seeded on startup)
// --------------------------------------------------------------------------------
// Provides a ready-to-use list of expense types.
// "other" is the fallback for expenses that don't fit any predefined type.
// ================================================================================
const EXPENSE_TYPES = [
  { title: 'Publicité', code: 'advertising', description: 'Publicité et marketing' },
  { title: 'Livraison', code: 'shipping', description: 'Frais de livraison' },
  { title: 'Internet', code: 'internet', description: 'Abonnement internet' },
  { title: 'Salaires', code: 'salaries', description: 'Salaires des employés' },
  { title: 'Loyer', code: 'rent', description: 'Loyer du local' },
  { title: 'Électricité', code: 'electricity', description: 'Factures d\'électricité' },
  { title: 'Eau', code: 'water', description: 'Factures d\'eau' },
  { title: 'Téléphone', code: 'phone', description: 'Factures de téléphone' },
  { title: 'Emballage', code: 'packaging', description: 'Matériel d\'emballage' },
  { title: 'Maintenance', code: 'maintenance', description: 'Maintenance et réparations' },
  { title: 'Autre', code: 'other', description: 'Autres dépenses' },
];
// ================================================================================


// ================================================================================
// seedExpenseTypes: insert expense types if the collection is empty
// --------------------------------------------------------------------------------
// Runs automatically on startup so the app has a usable list of types.
// Idempotent: does nothing if types already exist.
// ================================================================================
const seedExpenseTypes = async () => {
  const count = await ExpenseType.estimatedDocumentCount();
  if (count > 0) {
    logger.info({ count }, 'Expense types already seeded');
    return;
  }

  const docs = EXPENSE_TYPES.map((t) => ({ ...t, is_system: true, is_active: true }));
  await ExpenseType.insertMany(docs);

  logger.info({ count: docs.length }, 'Expense types seeded');
};
// ================================================================================
 

module.exports = { seedExpenseTypes, EXPENSE_TYPES };