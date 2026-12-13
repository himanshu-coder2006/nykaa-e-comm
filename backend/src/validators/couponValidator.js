const Joi = require('joi');

exports.couponSchema = Joi.object({
  code: Joi.string().required(),
  type: Joi.string().valid('percent', 'fixed'),
  value: Joi.number().min(0).required(),
  minOrderAmount: Joi.number().min(0),
  maxDiscount: Joi.number().min(0),
  usageLimit: Joi.number().min(0),
  perUserLimit: Joi.number().min(0),
  expiresAt: Joi.date().allow(null),
  isActive: Joi.boolean(),
  applicableCategories: Joi.array().items(Joi.string()),
  // REFLECT campaign extensions
  scope: Joi.string().valid('all', 'product', 'category'),
  applicableProducts: Joi.array().items(Joi.string()),
  description: Joi.string().allow('', null),
  firstOrderOnly: Joi.boolean(),
  minQuantity: Joi.number().min(0),
  campaignName: Joi.string().allow('', null),
  startsAt: Joi.date().allow(null),
});