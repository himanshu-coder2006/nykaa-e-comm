const Joi = require('joi');

const ZONES = ['north', 'south', 'east', 'west', 'central', 'northeast'];

const fields = {
  pincode: Joi.string().pattern(/^\d{6}$/).messages({
    'string.pattern.base': 'Pincode must be exactly 6 digits',
  }).required(),
  city: Joi.string().trim().min(1).max(80).required(),
  state: Joi.string().trim().min(1).max(80).required(),
  serviceable: Joi.boolean().default(true),
  deliveryCharge: Joi.number().min(0).max(100000).default(0),
  codAvailable: Joi.boolean().default(false),
  codCharge: Joi.number().min(0).max(100000).default(0),
  etaDays: Joi.number().integer().min(0).max(60).default(3),
  zone: Joi.string().valid(...ZONES).default('central'),
  pickupAvailable: Joi.boolean().default(false),
  remarks: Joi.string().allow('', null).max(500).default(''),
  isActive: Joi.boolean().default(true),
};

/** POST /admin/pincodes */
exports.pincodeCreateSchema = Joi.object(fields);

/**
 * PUT /admin/pincodes/:id — partial update. The pincode itself is the
 * natural key and is intentionally not editable.
 */
exports.pincodeUpdateSchema = Joi.object(
  Object.fromEntries(Object.entries(fields).filter(([k]) => k !== 'pincode'))
).min(1);

module.exports.ZONES = ZONES;
