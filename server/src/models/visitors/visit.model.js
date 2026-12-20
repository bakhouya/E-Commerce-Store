

const mongoose = require('mongoose');

// ================================================================================
// visitSchema: a single visit (24h-based, one per visitor per 24h)
// --------------------------------------------------------------------------------
// Why?
//   - A visit is recorded when a visitor arrives (and 24h passed since last visit).
//   - Stores context (landing page, referrer, UTM, device, ...).
// Fields:
//   - visitor: ref → Visitor
//   - visited_at: when the visit happened
//   - landing_page: first page visited
//   - referrer: where the visitor came from
//   - utm_source/medium/campaign: marketing parameters
//   - ip_hash, user_agent, device: context
// ================================================================================
const visitSchema = new mongoose.Schema(
  {
    
    visitor: { type: mongoose.Schema.Types.ObjectId, ref: 'Visitor', required: true },
    visited_at: { type: Date, default: Date.now },

    landing_page: { type: String, default: '/', maxlength: [300, 'Landing page too long'] },
    referrer: { type: String, default: null, maxlength: [500, 'Referrer too long'] },
    utm_source: { type: String, default: null },
    utm_medium: { type: String, default: null },
    utm_campaign: { type: String, default: null },

    ip_hash: { type: String, default: null },
    user_agent: { type: String, default: null, maxlength: [500, 'User agent too long'] },
    device: { type: String, enum: ['desktop', 'mobile', 'tablet', 'other'], default: 'other' },

  },
  { timestamps: false, versionKey: false }
);

// ================================================================================
// Indexes
// --------------------------------------------------------------------------------
//  visitor + visited_at: fast 24h check (last visit of a visitor).
//  visited_at: fast stats (last 24h, last 7 days, ...).
// ================================================================================
visitSchema.index({ visitor: 1, visited_at: -1 });
visitSchema.index({ visited_at: -1 });

module.exports = mongoose.model('Visit', visitSchema);