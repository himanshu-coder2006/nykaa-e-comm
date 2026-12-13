const mongoose = require('mongoose');
const crypto = require('crypto');

const emailSubscriberSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    name: { type: String, trim: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['active', 'unsubscribed', 'bounced', 'complained'],
      default: 'active',
      index: true,
    },
    // Legacy flag kept in sync with `status` so older readers keep working.
    isUnsubscribed: { type: Boolean, default: false },
    tags: [{ type: String }],
    segment: { type: String, default: '', trim: true, index: true },
    source: { type: String, enum: ['website', 'import', 'checkout', 'admin'], default: 'website' },
    subscribedAt: { type: Date, default: Date.now },
    unsubscribedAt: { type: Date },
    unsubscribeReason: { type: String, default: '' },
    lastOpenedAt: { type: Date },
    lastClickedAt: { type: Date },
    attributes: { type: mongoose.Schema.Types.Mixed, default: {} },
    /** Single-use token for public unsubscribe links. */
    unsubscribeToken: { type: String, default: '', index: true, sparse: true },
  },
  { timestamps: true }
);

/** Ensure every subscriber has a stable unsubscribe token. */
emailSubscriberSchema.pre('save', function preSaveSync(next) {
  if (this.isNew && !this.subscribedAt) this.subscribedAt = new Date();
  if (!this.unsubscribeToken) this.unsubscribeToken = crypto.randomBytes(24).toString('hex');
  if (this.status === 'unsubscribed') {
    this.isUnsubscribed = true;
    if (!this.unsubscribedAt) this.unsubscribedAt = new Date();
  } else if (this.isUnsubscribed === true && this.status === 'active' && !this.isNew) {
    this.isUnsubscribed = false;
  } else {
    this.isUnsubscribed = this.status !== 'active';
  }
  next();
});

emailSubscriberSchema.index({ tags: 1 });
emailSubscriberSchema.index({ status: 1, segment: 1 });

emailSubscriberSchema.pre('save', function preSaveSync(next) {
  if (this.isNew && !this.subscribedAt) this.subscribedAt = new Date();
  if (this.status === 'unsubscribed') {
    this.isUnsubscribed = true;
    if (!this.unsubscribedAt) this.unsubscribedAt = new Date();
  } else if (this.isUnsubscribed === true && this.status === 'active' && !this.isNew) {
    // legacy doc/flag flipped to unsubscribed
    this.isUnsubscribed = false;
  } else {
    this.isUnsubscribed = this.status !== 'active';
  }
  next();
});

module.exports = mongoose.model('EmailSubscriber', emailSubscriberSchema);
