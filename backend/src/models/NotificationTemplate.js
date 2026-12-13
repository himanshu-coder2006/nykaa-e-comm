const mongoose = require('mongoose');

const notificationTemplateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    kind: {
      type: String,
      enum: ['email', 'sms', 'whatsapp'],
      required: true,
    },
    subject: { type: String, default: '' },
    body: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('NotificationTemplate', notificationTemplateSchema);