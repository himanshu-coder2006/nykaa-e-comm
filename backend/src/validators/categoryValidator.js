const Joi = require('joi');

exports.categorySchema = Joi.object({
  key: Joi.string().required(),
  route: Joi.string().required(),
  title: Joi.string().required(),
  navLabel: Joi.string().allow('', null),
  tagline: Joi.string().allow('', null),
  description: Joi.string().allow('', null),
  heroImage: Joi.string().allow('', null),
  heroImageGroup: Joi.string().allow('', null),
  subcategories: Joi.array().items(Joi.object({
    slug: Joi.string().required(),
    title: Joi.string().required(),
    blurb: Joi.string().allow('', null),
    image: Joi.string().allow('', null),
    imageGroup: Joi.string().allow('', null),
    plp: Joi.string().required(),
  })),
  isActive: Joi.boolean(),
  sortOrder: Joi.number(),
});