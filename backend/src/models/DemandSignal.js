const mongoose = require('mongoose');

/**
 * Aggregated demand signal. The storefront reports searches/interest through
 * /admin/demand/track; the admin reviews and acts on the collected signals.
 * Legacy pincode/{area,interest,estimatedDemand,status} documents remain valid.
 */
const TYPES = ['no_results', 'out_of_stock', 'pincode_demand', 'trending', 'low_results'];
const RESOLUTIONS = ['open', 'reviewing', 'acted', 'dismissed'];

const demandSignalSchema = new mongoose.Schema(
  {
    type: { type: String, enum: TYPES, default: 'no_results', index: true },
    query: { type: String, default: '', trim: true, index: true },
    count: { type: Number, default: 1, min: 0 },
    lastSeenAt: { type: Date, default: Date.now, index: true },
    resolved: { type: String, enum: RESOLUTIONS, default: 'open', index: true },
    actionTaken: { type: String, default: '', trim: true },
    note: { type: String, default: '', trim: true },
    city: { type: String, default: '', trim: true },
    state: { type: String, default: '', trim: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    /* legacy fields kept for older documents/controllers */
    pincode: { type: String, default: '', trim: true, index: true },
    area: { type: String, default: '', trim: true },
    interest: { type: String, default: '', trim: true },
    estimatedDemand: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ['open', 'resolved'], default: 'open' },
    source: { type: String, default: 'website' },
  },
  { timestamps: true },
);

demandSignalSchema.pre('save', function sync(next) {
  if (!this.query && this.pincode) this.query = this.pincode;
  if (this.status === 'resolved' && this.resolved === 'open') this.resolved = 'acted';
  if (this.resolved !== 'open' && this.status === 'open') this.status = 'resolved';
  next();
});

module.exports = mongoose.model('DemandSignal', demandSignalSchema);
