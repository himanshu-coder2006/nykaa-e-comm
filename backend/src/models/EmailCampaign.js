const mongoose = require('mongoose');

const emailCampaignSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    previewText: { type: String, default: '', trim: true },
    html: { type: String, default: '' },
    /** Visual editor state (GrapesJS design JSON) for the compose UI. */
    designJson: { type: mongoose.Schema.Types.Mixed, default: {} },
    text: { type: String, default: '' },
    layout: { type: String, enum: ['branded', 'blank'], default: 'branded' },
    segment: {
      type: String,
      enum: ['all', 'new-customers', 'repeat-buyers', 'high-value', 'abandoned-cart', 'specific'],
      default: 'all',
    },
    subscriberIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'EmailSubscriber' }],
    toEmails: [{ type: String, trim: true, lowercase: true }],
    template: { type: String, default: 'default' },
    templateId: { type: mongoose.Schema.Types.ObjectId, ref: 'NotificationTemplate' },
    sendMode: { type: String, enum: ['immediate', 'scheduled'], default: 'immediate' },
    status: { type: String, enum: ['draft', 'sending', 'sent', 'scheduled', 'failed'], default: 'draft', index: true },
    scheduledAt: { type: Date, index: true },
    sentAt: { type: Date },
    deliveredCount: { type: Number, default: 0 },
    failedCount: { type: Number, default: 0 },
    openedCount: { type: Number, default: 0 },
    clickedCount: { type: Number, default: 0 },
    /** Aggregated delivery stats. */
    stats: {
      total: { type: Number, default: 0 },
      sent: { type: Number, default: 0 },
      failed: { type: Number, default: 0 },
      opened: { type: Number, default: 0 },
      clicked: { type: Number, default: 0 },
      unsubscribed: { type: Number, default: 0 },
    },
    createdBy: { type: String, default: '' },
    lastError: { type: String, default: '' },
  },
  { timestamps: true },
);

module.exports = mongoose.model('EmailCampaign', emailCampaignSchema);
