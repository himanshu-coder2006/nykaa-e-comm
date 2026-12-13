const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const auth = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { adminProtect } = require('../middleware/adminAuth');
const validate = require('../middleware/validate');
const {
  registerSchema,
  loginSchema,
  adminLoginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  adminForgotPasswordSchema,
  adminResetPasswordSchema,
  adminVerify2faSchema,
  twoFaCodeSchema,
} = require('../validators/authValidator');

/**
 * Strict limiter for credential endpoints (login, password reset, 2FA).
 * Stricter than the global 1000/15min limiter in app.js: 20 attempts per
 * IP per 15 minutes, applied inline only on these routes.
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts, please try again in 15 minutes' },
});

router.post('/register', validate(registerSchema), auth.register);
router.post('/login', validate(loginSchema), auth.login);
router.post('/logout', auth.logout);
router.get('/me', protect, auth.me);
router.post('/forgot-password', validate(forgotPasswordSchema), auth.forgotPassword);
router.post('/reset-password', validate(resetPasswordSchema), auth.resetPassword);

// --- admin auth (group A) ---
router.post('/admin/login', authLimiter, validate(adminLoginSchema), auth.adminLogin);
router.post('/admin/refresh', auth.adminRefresh);
// logout resolves the admin best-effort and always clears both cookies
router.post('/admin/logout', auth.adminLogout);
router.post('/admin/verify-2fa', authLimiter, validate(adminVerify2faSchema), auth.adminVerify2fa);

router.post('/admin/2fa/setup', adminProtect, auth.admin2faSetup);
router.post('/admin/2fa/verify', authLimiter, adminProtect, validate(twoFaCodeSchema), auth.admin2faVerify);
router.post('/admin/2fa/disable', authLimiter, adminProtect, validate(twoFaCodeSchema), auth.admin2faDisable);

router.post('/admin/forgot-password', authLimiter, validate(adminForgotPasswordSchema), auth.adminForgotPassword);
router.post('/admin/reset-password', authLimiter, validate(adminResetPasswordSchema), auth.adminResetPassword);

router.get('/admin/me', adminProtect, auth.adminMe);

module.exports = router;
