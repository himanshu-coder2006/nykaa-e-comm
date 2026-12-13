const Joi = require('joi');

exports.brandSchema = Joi.object({
  slug: Joi.string().required(),
  name: Joi.string().required(),
  letter: Joi.string().allow('', null),
  tagline: Joi.string().allow('', null),
  about: Joi.string().allow('', null),
  image: Joi.string().allow('', null),
  imageGroup: Joi.string().allow('', null),
  categories: Joi.array().items(Joi.string()),
  isActive: Joi.boolean(),
});