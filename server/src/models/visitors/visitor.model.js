

const mongoose = require('mongoose');

// ================================================================================
// visitorSchema: a unique visitor (identified by visitor_id from the client)
// --------------------------------------------------------------------------------
// Why?
//   - A visitor is identified by a UUID stored in the client (cookie/localStorage).
//   - Created once per visitor (never duplicated).
//   - Tracks first/last visit and total visits (24h-based).
// Fields:
//   - visitor_id: UUID (unique, from the client)
//   - first_visit_at: first time seen
//   - last_visit_at: last COUNTED visit (24h-based)
//   - visits_count: total counted visits
//   - ip_hash: hashed IP (never raw IP, for privacy)
//   - user_agent: last known user agent
//   - device: desktop | mobile | tablet | other
//   - referrer: first referrer
//   - user: linked User (if the visitor logged in later)
// ================================================================================
const visitorSchema = new mongoose.Schema(
  {
    visitor_id: { type: String, required: [true, 'Visitor ID is required'], unique: true, trim: true, maxlength: [100, 'Visitor ID too long'] },

    first_visit_at: { type: Date, default: Date.now },
    last_visit_at: { type: Date, default: Date.now },
    visits_count: { type: Number, default: 1, min: [1, 'Visits count must be at least 1'] },
    ip_hash: { type: String, default: null },
    user_agent: { type: String, default: null, maxlength: [500, 'User agent too long'] },
    device: { type: String, enum: ['desktop', 'mobile', 'tablet', 'other'], default: 'other' },
    referrer: { type: String, default: null, maxlength: [500, 'Referrer too long'] },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true, versionKey: false }
);
// ================================================================================



// ================================================================================
// Indexes
// --------------------------------------------------------------------------------
// visitor_id: unique index (already created by unique: true).
// last_visit_at: fast queries (recent visitors, 24h check).
// ================================================================================
visitorSchema.index({ last_visit_at: -1 });
// ================================================================================


module.exports = mongoose.model('Visitor', visitorSchema);