const Joi = require('joi');
const { ROLE_LIST, PERMISSIONS } = require('../config/roles');

const permissionItem = Joi.string().valid(...PERMISSIONS);
const permissionList = Joi.array().items(permissionItem).max(PERMISSIONS.length);

/** POST /admin/admins — create an admin account. */
exports.adminCreateSchema = Joi.object({
  name: Joi.string().min(2).max(80).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required(),
  role: Joi.string().valid(...ROLE_LIST).default('admin'),
  // omit -> filled from the role defaults in the controller
  permissions: permissionList.optional(),
  phone: Joi.string().allow('', null).max(20).optional(),
});

/** PUT /admin/admins/:id — partial update (password has its own endpoint). */
exports.adminUpdateSchema = Joi.object({
  name: Joi.string().min(2).max(80).optional(),
  email: Joi.string().email().optional(),
  role: Joi.string().valid(...ROLE_LIST).optional(),
  permissions: permissionList.optional(),
  isActive: Joi.boolean().optional(),
  phone: Joi.string().allow('', null).max(20).optional(),
}).min(1);

/** PUT /admin/admins/:id/password */
exports.adminPasswordSchema = Joi.object({
  password: Joi.string().min(8).max(128).required(),
});

/** PUT /admin/admins/:id/permissions */
exports.adminPermissionsSchema = Joi.object({
  permissions: permissionList.required(),
});
