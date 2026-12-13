const mongoose = require('mongoose');
const crypto = require('crypto');

/**
 * One row per campaign recipient. Tracks delivery/engagement per
 * (campaign, subscriber) pair so we can report open/click rates and
 * avoid re-sending to the same person twice.
 */
const campaignRecipientSchema = new mongoose.Schema(
  {
    campaignId: { type: mongoose.Schema.Types.ObjectId, ref: 'EmailCampaign', required: true, index: true },
    subscriberId: { type: mongoose.Schema.Types.ObjectId, ref: 'EmailSubscriber', required: true, index: true },
    status: { type: String, enum: ['pending', 'sent', 'failed', 'bounced'], default: 'pending', index: true },
    error: { type: String, default: '', trim: true },
    openedAt: { type: Date },
    clickedAt: { type: Date },
    unsubscribedAt: { type: Date },
    messageId: { type: String, default: '', trim: true },
  },
  { timestamps: true },
);

// One recipient row per campaign+subscriber combination.
campaignRecipientSchema.index({ campaignId: 1, subscriberId: 1 }, { unique: true });

module.exports = mongoose.model('CampaignRecipient', campaignRecipientSchema);
