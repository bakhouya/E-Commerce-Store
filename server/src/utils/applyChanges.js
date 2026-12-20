


// ================================================================================
// applyChanges: copy changed fields from data to doc, return the diff
// --------------------------------------------------------------------------------
// Why?
//  Avoids repeating the same loop in every update service (User, Category,
//  Service, Slider, Product, ...).
//  Trims string values (safe for booleans and numbers).
//  Returns a diff { field: { avant, après } } for audit logs.
// How to use?
//  const modifications = applyChanges(category, data, ALLOWED_UPDATE_FIELDS);
// ================================================================================
const applyChanges = (doc, data, fields) => {

  const changes = {};

  for (const field of fields) {
    if (data[field] === undefined) continue;

    const value = typeof data[field] === 'string' ? data[field].trim() : data[field];
    if (value === doc[field]) continue;

    changes[field] = { avant: doc[field], après: value };
    doc[field] = value ;

  }

  return changes;

};
// ================================================================================


module.exports = { applyChanges };


