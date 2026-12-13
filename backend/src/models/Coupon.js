const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    type: { type: String, enum: ['percent', 'fixed'], default: 'percent' },
    value: { type: Number, required: true, min: 0 },
    minOrderAmount: { type: Number, default: 0, min: 0 },
    maxDiscount: { type: Number, default: 0, min: 0 },
    usageLimit: { type: Number, default: 0, min: 0 },
    usedCount: { type: Number, default: 0, min: 0 },
    perUserLimit: { type: Number, default: 1, min: 0 },
    expiresAt: { type: Date },
    isActive: { type: Boolean, default: true },
    applicableCategories: [{ type: String }],

    // --- REFLECT campaign extensions ---
    scope: { type: String, enum: ['all', 'product', 'category'], default: 'all' },
    applicableProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    description: { type: String, default: '', trim: true },
    firstOrderOnly: { type: Boolean, default: false },
    minQuantity: { type: Number, default: 0, min: 0 },
    campaignName: { type: String, default: '', trim: true },
    startsAt: { type: Date, default: null },
    // Per-user redemptions (with meta) so per-user usage can be computed reliably.
    redeemedBy: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
        usedAt: { type: Date, default: Date.now },
        orderAmount: { type: Number, default: 0 },
      },
    ],
  },
  { timestamps: true }
);

couponSchema.methods.timesUsedBy = function timesUsedBy(userId) {
  if (!userId) return 0;
  const id = String(userId);
  return (this.redeemedBy || []).filter((r) => r && r.user && String(r.user) === id).length;
};

module.exports = mongoose.model('Coupon', couponSchema);