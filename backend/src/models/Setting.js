const mongoose = require('mongoose');

/**
 * Singleton application-settings store.
 *
 * One document is upserted by `key: 'app'`; everything lives inside the
 * `value` mixed map. Documented default shape (all keys optional — missing
 * keys simply fall back to the code defaults):
 *
 * {
 *   siteName: 'Reflect Fashion',
 *   tagline: 'Packaging that sells your product',
 *   siteUrl: 'https://example.com',
 *   logo: '/uploads/logo.png',
 *   favicon: '/uploads/favicon.png',
 *   supportEmail: 'support@example.com',
 *   supportPhone: '+91 98765 43210',
 *   whatsapp: '+91 98765 43210',
 *   address: { line1, line2, city, state, pincode },
 *   gst: {
 *     gstin, legalName, state, placeOfSupply, hsnDefault,
 *     invoicePrefix, invoiceNextNumber, showGstBreakup, currencySymbol,
 *   },
 *   smtp: { host, port, secure, user, pass, from, fromName, enabled },
 *   payments: { razorpayKeyId, razorpaySecret, codEnabled, upiEnabled, testMode },
 *   sms: { provider, apiKey, senderId, enabled },
 *   whatsapp: { provider, apiKey, template, enabled },
 *   whatsappNumber: '+91 98765 43210',   // public storefront contact number
 *   security: { passwordMinLength, loginAlerts, twoFactorRequired },
 *   theme: { primaryColor, accentColor },
 * }
 *
 * NOTE: `whatsapp` holds provider credentials (never returned publicly); the
 * public contact number shown on the storefront lives in `whatsappNumber`.
 *
 * Secrets (`smtp.pass`, `payments.razorpaySecret`, `sms.apiKey`, ...) must
 * never be written to audit logs in plain text — `utils/audit.js` masks them.
 */
const settingSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'app', trim: true, unique: true, index: true },
    value: { type: {}, default: () => ({}) },
  },
  { timestamps: true, minimize: false }
);

/** Fast in-process cache so hot paths (mailer, storefront) don't hammer Mongo. */
let cachedPromise = null;

settingSchema.statics.getApp = function getApp() {
  if (!cachedPromise) {
    cachedPromise = this.findOne({ key: 'app' })
      .lean()
      .then((doc) => (doc && doc.value ? doc.value : {}))
      .catch(() => ({}))
      .finally(() => {
        // refresh on every call; just avoid stampedes within one tick
        setTimeout(() => { cachedPromise = null; }, 1000).unref?.();
      });
  }
  return cachedPromise;
};

settingSchema.statics.invalidateCache = function invalidateCache() {
  cachedPromise = null;
};

module.exports = mongoose.model('Setting', settingSchema);
