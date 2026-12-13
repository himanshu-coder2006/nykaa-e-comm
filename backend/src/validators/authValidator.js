const Joi = require('joi');

exports.registerSchema = Joi.object({
  name: Joi.string().min(2).max(80).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(128).required(),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required(),
  phone: Joi.string().allow('', null).trim(),
  terms: Joi.boolean().valid(true).required(),
});

exports.loginSchema = Joi.object({
  emailOrPhone: Joi.string().required(),
  password: Joi.string().required(),
});

exports.adminLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

exports.forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
});

exports.resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  password: Joi.string().min(6).max(128).required(),
});

// --- admin auth extensions (group A) ---

/** Admin forgot-password: same shape as the storefront, min-8 enforced on reset. */
exports.adminForgotPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
});

exports.adminResetPasswordSchema = Joi.object({
  token: Joi.string().min(16).required(),
  password: Joi.string().min(8).max(128).required(),
});

exports.adminVerify2faSchema = Joi.object({
  email: Joi.string().email().required(),
  // 6-digit TOTP or a single-use backup code (alphanumeric, dashes allowed)
  code: Joi.string().min(4).max(64).required(),
});

exports.twoFaCodeSchema = Joi.object({
  code: Joi.string().min(4).max(64).required(),
});

exports.addressSchema = Joi.object({
  name: Joi.string().required(),
  phone: Joi.string().required(),
  line1: Joi.string().required(),
  line2: Joi.string().allow('', null),
  city: Joi.string().required(),
  state: Joi.string().required(),
  pincode: Joi.string().pattern(/^\d{6}$/).required(),
  type: Joi.string().valid('Home', 'Work', 'Other'),
  isDefault: Joi.boolean(),
});