const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, trim: true, default: '' },
    comment: { type: String, trim: true, default: '' },
    images: [{ type: String }],
    isApproved: { type: Boolean, default: false },
    helpfulCount: { type: Number, default: 0, min: 0 },

    // --- REFLECT review extensions ---
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'approved' },
    reply: { type: String, default: '' },
    replyAt: { type: Date },
    replyBy: { type: String, default: '' },
    reportedCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

reviewSchema.index({ product: 1, user: 1 }, { unique: true });

// Keep legacy `isApproved` in sync with the moderation `status`.
reviewSchema.pre('save', function preSaveSync(next) {
  if (this.isNew && this.status === undefined) {
    this.status = this.isApproved ? 'approved' : 'pending';
  }
  this.isApproved = this.status === 'approved';
  next();
});

module.exports = mongoose.model('Review', reviewSchema);
