const Setting = require('../models/Setting');
const { audit, SENSITIVE_KEY, MASK, diffObjects } = require('../utils/audit');

/**
 * Settings API.
 *
 *  GET  /settings/public  – unauthenticated, whitelisted branding fields only
 *  GET  /settings/admin   – full document (settings.view)
 *  PUT  /settings/admin   – deep merge-patch of known keys (settings.edit)
 *
 * Unknown top-level keys and unknown nested keys are rejected outright so a
 * request can never smuggle arbitrary data into the store (mass-assignment
 * guard). Sensitive values echoed back as MASK ('••••') are ignored so an
 * admin UI can round-trip a form without wiping stored secrets.
 */

const DEFAULTS = {
  siteName: 'Reflect Fashion',
  tagline: '',
  siteUrl: '',
  logo: '',
  favicon: '',
  supportEmail: '',
  supportPhone: '',
  whatsappNumber: '',
  address: { line1: '', line2: '', city: '', state: '', pincode: '' },
  gst: {
    gstin: '',
    legalName: '',
    state: '',
    placeOfSupply: '',
    hsnDefault: '',
    invoicePrefix: 'INV-',
    invoiceNextNumber: 1,
    showGstBreakup: true,
    currencySymbol: '₹',
  },
  smtp: { host: '', port: 0, secure: false, user: '', pass: '', from: '', fromName: '', enabled: false },
  payments: { razorpayKeyId: '', razorpaySecret: '', codEnabled: true, upiEnabled: false, testMode: true },
  sms: { provider: '', apiKey: '', senderId: '', enabled: false },
  whatsapp: { provider: '', apiKey: '', template: '', enabled: false },
  security: { passwordMinLength: 8, loginAlerts: true, twoFactorRequired: false },
  theme: { primaryColor: '#1B1750', accentColor: '#F97316' },
};

const ALLOWED_KEYS = Object.keys(DEFAULTS);
const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);

/** Validate a nested patch against the documented default shape. */
const validatePatchValue = (template, patch, path, errors) => {
  if (isPlainObject(template)) {
    if (!isPlainObject(patch)) {
      errors.push(`${path} must be an object`);
      return;
    }
    for (const [k, v] of Object.entries(patch)) {
      if (!Object.prototype.hasOwnProperty.call(template, k)) {
        errors.push(`Unknown setting: ${path}.${k}`);
        continue;
      }
      const expected = typeOf(template[k]);
      const actual = typeOf(v);
      // numbers may arrive as numeric strings; booleans must be real booleans
      if (expected === 'number' && actual === 'string' && v.trim() !== '' && !Number.isNaN(Number(v))) continue;
      if (expected !== actual && !(expected === 'number' && actual === 'null')) {
        errors.push(`${path}.${k} must be ${expected} (got ${actual})`);
      }
      if (expected === 'string' && typeof v === 'string' && v.length > 2000) {
        errors.push(`${path}.${k} is too long`);
      }
    }
    return;
  }
  const expected = typeOf(template);
  const actual = typeOf(patch);
  if (expected !== actual && !(expected === 'number' && (actual === 'string' || actual === 'null'))) {
    errors.push(`${path} must be ${expected} (got ${actual})`);
  }
};

/** Deep merge patch into base (objects merge, scalars/arrays replace). */
const deepMerge = (base, patch) => {
  const out = isPlainObject(base) ? { ...base } : {};
  for (const [k, v] of Object.entries(patch)) {
    if (SENSITIVE_KEY.test(k) && v === MASK) continue; // masked passthrough: keep stored secret
    if (isPlainObject(v) && isPlainObject(out[k])) out[k] = deepMerge(out[k], v);
    else out[k] = v;
  }
  return out;
};

exports.getPublic = async (req, res, next) => {
  try {
    const value = await Setting.getApp();
    const gst = isPlainObject(value.gst) ? value.gst : {};
    res.json({
      success: true,
      data: {
        siteName: value.siteName || DEFAULTS.siteName,
        tagline: value.tagline || DEFAULTS.tagline,
        siteUrl: value.siteUrl || DEFAULTS.siteUrl,
        logo: value.logo || '',
        favicon: value.favicon || '',
        supportEmail: value.supportEmail || '',
        supportPhone: value.supportPhone || '',
        whatsapp: value.whatsappNumber || (typeof value.whatsapp === 'string' ? value.whatsapp : ''),
        address: isPlainObject(value.address) ? value.address : DEFAULTS.address,
        gst: { gstin: gst.gstin || '', legalName: gst.legalName || '' },
        theme: isPlainObject(value.theme) ? value.theme : DEFAULTS.theme,
        currency: gst.currencySymbol || DEFAULTS.gst.currencySymbol,
      },
    });
  } catch (err) { next(err); }
};

exports.getAdmin = async (req, res, next) => {
  try {
    const doc = await Setting.findOne({ key: 'app' }).lean();
    res.json({ success: true, data: (doc && doc.value) || {} });
  } catch (err) { next(err); }
};

exports.updateAdmin = async (req, res, next) => {
  try {
    const patch = req.body;
    if (!isPlainObject(patch) || Object.keys(patch).length === 0) {
      return res.status(400).json({ success: false, message: 'A non-empty settings object is required' });
    }

    const errors = [];
    for (const key of Object.keys(patch)) {
      if (!ALLOWED_KEYS.includes(key)) errors.push(`Unknown setting: ${key}`);
      else validatePatchValue(DEFAULTS[key], patch[key], key, errors);
    }
    if (errors.length) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }

    const doc = (await Setting.findOne({ key: 'app' })) || new Setting({ key: 'app', value: {} });
    const before = doc.value && Object.keys(doc.value).length ? doc.value : {};
    const after = deepMerge(before, patch);
    doc.value = after;
    await doc.save();
    Setting.invalidateCache();

    const changes = diffObjects(before, after);
    if (changes.length) {
      await audit({
        req,
        action: 'update',
        entity: 'settings',
        entityId: 'app',
        entityLabel: 'Application settings',
        before,
        after,
        meta: { changedKeys: changes.map((c) => c.field) },
      });
    }

    res.json({ success: true, data: after, changed: changes.map((c) => c.field) });
  } catch (err) { next(err); }
};
