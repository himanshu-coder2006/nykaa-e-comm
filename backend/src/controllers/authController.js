const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const Admin = require('../models/Admin');
const {
  signToken,
  setAuthCookie,
  clearAuthCookie,
  signAdminAccessToken,
  setAdminAccessCookie,
  setAdminRefreshCookie,
  clearAdminAuthCookies,
  adminRefreshTtlMs,
  ADMIN_REFRESH_COOKIE,
  ADMIN_ACCESS_COOKIE,
} = require('../utils/token');
const { audit } = require('../utils/audit');
const { generateSecret, verifyTotp, otpauthUrl, manualKey } = require('../utils/totp');
const { sendMail } = require('../utils/mailer');

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

const sha256 = (value) => crypto.createHash('sha256').update(String(value)).digest('hex');

const newRefreshToken = () => crypto.randomBytes(48).toString('hex');

/** Audit helper that labels the acting admin when only credentials are known. */
const auditAuth = (req, action, entityId, entityLabel, meta) =>
  audit({ req, action, entity: 'auth', entityId, entityLabel, meta });

/**
 * Persist a rotated refresh token on the admin and set BOTH admin cookies
 * (short-lived access + 7d refresh). Returns the access token.
 */
const issueAdminSession = async (req, res, admin) => {
  const refreshToken = newRefreshToken();
  admin.refreshToken = {
    hash: sha256(refreshToken),
    issuedAt: new Date(),
    expiresAt: new Date(Date.now() + adminRefreshTtlMs()),
  };
  admin.lastActiveAt = new Date();
  await admin.save();

  const accessToken = signAdminAccessToken({ id: admin._id, role: admin.role, isAdmin: true });
  setAdminAccessCookie(res, accessToken);
  setAdminRefreshCookie(res, refreshToken);
  return accessToken;
};

/** Consume a backup code (stored as sha256). Returns true and removes it on match. */
const consumeBackupCode = (admin, code) => {
  const codes = admin.twoFactor && Array.isArray(admin.twoFactor.backupCodes)
    ? admin.twoFactor.backupCodes
    : [];
  const normalized = String(code || '').replace(/[^a-z0-9]/gi, '').toUpperCase();
  if (!normalized) return false;
  const hashed = sha256(normalized).toUpperCase();
  const idx = codes.indexOf(hashed);
  if (idx === -1) return false;
  codes.splice(idx, 1);
  return true;
};

/** Verify a TOTP code or a single-use backup code (and consume the backup). */
const verifySecondFactor = (admin, code) => {
  if (!admin.twoFactor || !admin.twoFactor.secret) return false;
  if (verifyTotp(admin.twoFactor.secret, code)) return true;
  return consumeBackupCode(admin, code);
};

// ---------------------------------------------------------------------------
// storefront auth (unchanged behaviour)
// ---------------------------------------------------------------------------

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone, confirmPassword, terms } = req.body;

    if (confirmPassword !== undefined && confirmPassword !== password) {
      return res.status(400).json({ success: false, message: 'Passwords do not match' });
    }

    // Check terms acceptance
    if (!terms) {
      return res.status(400).json({ success: false, message: 'Terms and conditions must be accepted' });
    }

    // Check duplicate email
    const emailExists = await User.findOne({ email: email.trim().toLowerCase() });
    if (emailExists) return res.status(409).json({ success: false, message: 'Email already registered' });

    // Check duplicate phone (if provided)
    if (phone && phone.trim()) {
      const phoneExists = await User.findOne({ phone: phone.trim() });
      if (phoneExists) return res.status(409).json({ success: false, message: 'Phone number already registered' });
    }

    const user = await User.create({ name, email: email.trim().toLowerCase(), password, phone: phone ? phone.trim() : '' });
    const token = signToken({ id: user._id, role: 'customer' });
    setAuthCookie(res, token);
    res.status(201).json({ success: true, data: user, token });
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { emailOrPhone, password } = req.body;

    // Try to find user by email or phone
    const query = emailOrPhone.includes('@') ? { email: emailOrPhone.trim().toLowerCase() } : { phone: emailOrPhone.trim() };
    const user = await User.findOne(query).select('+password');

    if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    if (user.isBlocked) return res.status(403).json({ success: false, message: 'Account blocked' });

    user.lastLogin = new Date();
    await user.save();

    const token = signToken({ id: user._id, role: 'customer' });
    setAuthCookie(res, token);
    res.json({ success: true, data: user.toJSON(), token });
  } catch (err) { next(err); }
};

exports.logout = async (req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: 'Logged out' });
};

exports.me = async (req, res) => {
  res.json({ success: true, data: req.user });
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.json({ success: true, message: 'If the email exists, a reset link was sent' });

    // Generate secure reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour expiry
    await user.save();

    // In production, send email; here return success without exposing token
    res.json({ success: true, message: 'If the email exists, a reset link was sent' });
  } catch (err) { next(err); }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const hashed = crypto.createHash('sha256').update(req.body.token).digest('hex');
    const user = await User.findOne({ resetPasswordToken: hashed, resetPasswordExpires: { $gt: new Date() } }).select('+password');

    if (!user) return res.status(400).json({ success: false, message: 'Invalid or expired token' });

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ success: true, message: 'Password reset successful' });
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------------
// admin auth
// ---------------------------------------------------------------------------

exports.adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email: String(email).toLowerCase() }).select('+password');
    const fail = (status, message) => {
      auditAuth(req, 'admin.login_failed', undefined, email, { reason: message });
      return res.status(status).json({ success: false, message });
    };

    if (!admin) return fail(401, 'Invalid credentials');
    const ok = await admin.comparePassword(password);
    if (!ok) return fail(401, 'Invalid credentials');
    if (!admin.isActive) return fail(403, 'Admin inactive');

    // 2FA enabled -> hand out a short-lived challenge token, NO cookies yet.
    if (admin.twoFactor && admin.twoFactor.enabled) {
      const tmpToken = jwt.sign(
        { id: admin._id, purpose: '2fa' },
        process.env.JWT_SECRET,
        { expiresIn: '5m' }
      );
      return res.json({
        success: true,
        data: { requires2FA: true, tmpToken, email: admin.email },
      });
    }

    admin.lastLogin = new Date();
    req.admin = admin; // actor context for the audit entry
    const token = await issueAdminSession(req, res, admin);
    auditAuth(req, 'admin.login', String(admin._id), admin.email);
    res.json({ success: true, data: admin, token });
  } catch (err) { next(err); }
};

exports.adminVerify2fa = async (req, res, next) => {
  try {
    const { email, code } = req.body;
    const admin = await Admin.findOne({ email: String(email || '').toLowerCase() })
      .select('+twoFactor.secret +twoFactor.backupCodes');

    const failAudit = (reason) =>
      auditAuth(req, 'admin.login_failed', admin ? String(admin._id) : undefined, email, { reason });

    if (!admin || !admin.isActive) {
      failAudit('unknown admin');
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    if (!admin.twoFactor || !admin.twoFactor.enabled || !admin.twoFactor.secret) {
      failAudit('2fa not enabled');
      return res.status(400).json({ success: false, message: 'Two-factor authentication is not enabled' });
    }
    if (!verifySecondFactor(admin, code)) {
      failAudit('invalid 2fa code');
      return res.status(401).json({ success: false, message: 'Invalid authentication code' });
    }

    admin.lastLogin = new Date();
    req.admin = admin;
    const token = await issueAdminSession(req, res, admin);
    auditAuth(req, 'admin.2fa_login', String(admin._id), admin.email);
    res.json({ success: true, data: admin, token });
  } catch (err) { next(err); }
};

exports.adminLogout = async (req, res, next) => {
  try {
    // Works with or without a still-valid access token so the browser can
    // always clean up: resolve the admin best-effort, then always clear.
    const token =
      req.cookies?.[ADMIN_ACCESS_COOKIE()] ||
      (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.split(' ')[1] : null);

    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded && decoded.isAdmin === true) {
          const admin = await Admin.findById(decoded.id).select('+refreshToken');
          if (admin) {
            req.admin = admin;
            if (admin.refreshToken && admin.refreshToken.hash) {
              admin.refreshToken = null;
              admin.lastActiveAt = new Date();
              await admin.save();
            }
            auditAuth(req, 'admin.logout', String(admin._id), admin.email);
          }
        }
      } catch (e) { /* expired/invalid access token — still clear cookies */ }
    }

    clearAdminAuthCookies(res);
    res.json({ success: true, message: 'Admin logged out' });
  } catch (err) { next(err); }
};

/**
 * POST /auth/admin/refresh — rotate the refresh cookie into a fresh pair.
 * On any failure both cookies are cleared so the client falls back to login.
 */
exports.adminRefresh = async (req, res, next) => {
  try {
    const raw = req.cookies?.[ADMIN_REFRESH_COOKIE()];
    const deny = (message) => {
      clearAdminAuthCookies(res);
      return res.status(401).json({ success: false, message });
    };
    if (!raw) return deny('No refresh token');

    const admin = await Admin.findOne({ 'refreshToken.hash': sha256(raw) }).select('+refreshToken');
    if (!admin || !admin.isActive) return deny('Invalid refresh token');
    if (!admin.refreshToken || !admin.refreshToken.expiresAt || admin.refreshToken.expiresAt < new Date()) {
      return deny('Refresh token expired');
    }

    const token = await issueAdminSession(req, res, admin);
    res.json({ success: true, data: admin, token });
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------------
// admin two-factor authentication
// ---------------------------------------------------------------------------

exports.admin2faSetup = async (req, res, next) => {
  try {
    const admin = await Admin.findById(req.admin._id).select('+twoFactor.secret +twoFactor.backupCodes');
    if (!admin) return res.status(404).json({ success: false, message: 'Admin not found' });
    if (admin.twoFactor && admin.twoFactor.enabled) {
      return res.status(400).json({ success: false, message: 'Two-factor authentication is already enabled' });
    }

    const secret = generateSecret();
    admin.twoFactor = admin.twoFactor || {};
    admin.twoFactor.secret = secret;
    admin.twoFactor.enabled = false; // stays disabled until verified
    await admin.save();

    auditAuth(req, 'admin.2fa_setup', String(admin._id), admin.email);
    res.json({
      success: true,
      data: {
        secret,
        otpauthUrl: otpauthUrl({ email: admin.email, secret }),
        manualEntryKey: manualKey(secret),
      },
    });
  } catch (err) { next(err); }
};

exports.admin2faVerify = async (req, res, next) => {
  try {
    const { code } = req.body;
    const admin = await Admin.findById(req.admin._id).select('+twoFactor.secret +twoFactor.backupCodes');
    if (!admin) return res.status(404).json({ success: false, message: 'Admin not found' });
    if (admin.twoFactor && admin.twoFactor.enabled) {
      return res.status(400).json({ success: false, message: 'Two-factor authentication is already enabled' });
    }
    if (!admin.twoFactor || !admin.twoFactor.secret) {
      return res.status(400).json({ success: false, message: 'Run 2FA setup first' });
    }
    if (!verifyTotp(admin.twoFactor.secret, code)) {
      auditAuth(req, 'admin.2fa_verify_failed', String(admin._id), admin.email);
      return res.status(400).json({ success: false, message: 'Invalid authentication code' });
    }

    const backupCodes = Array.from({ length: 8 }, () =>
      crypto.randomBytes(5).toString('hex').toUpperCase()
    );
    admin.twoFactor.enabled = true;
    admin.twoFactor.backupCodes = backupCodes.map(sha256);
    await admin.save();

    auditAuth(req, 'admin.2fa_enabled', String(admin._id), admin.email);
    res.json({
      success: true,
      message: 'Two-factor authentication enabled. Store these backup codes somewhere safe.',
      data: { enabled: true, backupCodes },
    });
  } catch (err) { next(err); }
};

exports.admin2faDisable = async (req, res, next) => {
  try {
    const { code } = req.body;
    const admin = await Admin.findById(req.admin._id).select('+twoFactor.secret +twoFactor.backupCodes');
    if (!admin) return res.status(404).json({ success: false, message: 'Admin not found' });
    if (!admin.twoFactor || !admin.twoFactor.enabled) {
      return res.status(400).json({ success: false, message: 'Two-factor authentication is not enabled' });
    }
    if (!verifySecondFactor(admin, code)) {
      auditAuth(req, 'admin.2fa_disable_failed', String(admin._id), admin.email);
      return res.status(400).json({ success: false, message: 'Invalid authentication code' });
    }

    admin.twoFactor.enabled = false;
    admin.twoFactor.secret = undefined;
    admin.twoFactor.backupCodes = [];
    await admin.save();

    auditAuth(req, 'admin.2fa_disabled', String(admin._id), admin.email);
    res.json({ success: true, message: 'Two-factor authentication disabled', data: { enabled: false } });
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------------
// admin password recovery
// ---------------------------------------------------------------------------

/**
 * Always answers with the same generic message (no account enumeration).
 * When SMTP is NOT configured and NODE_ENV !== 'production' the response also
 * carries `devToken` / `devLink` so the reset flow is testable locally.
 */
exports.adminForgotPassword = async (req, res, next) => {
  try {
    const email = String(req.body.email).toLowerCase();
    const message = 'If that address exists, a reset link has been sent.';
    const admin = await Admin.findOne({ email });

    if (admin && admin.isActive) {
      const token = crypto.randomBytes(32).toString('hex');
      admin.adminResetToken = sha256(token);
      admin.adminResetExpires = new Date(Date.now() + 15 * 60 * 1000);
      await admin.save();

      const base = (process.env.ADMIN_URL || process.env.CLIENT_URL || 'http://localhost:3000').replace(/\/$/, '');
      const link = `${base}/reset-password?token=${token}`;
      const mail = await sendMail({
        to: admin.email,
        subject: 'Reset your Reflect Fashion admin password',
        html: [
          `<p>Hi ${admin.name || 'there'},</p>`,
          '<p>We received a request to reset your admin password.</p>',
          `<p><a href="${link}">Reset password</a></p>`,
          '<p>The link expires in 15 minutes. If you did not request this, ignore this email.</p>',
        ].join(''),
        text: `Reset your password: ${link} (expires in 15 minutes)`,
      });
      auditAuth(req, 'admin.password_reset_request', String(admin._id), admin.email, {
        mailSkipped: !mail.delivered,
        mailReason: mail.reason || null,
      });

      if (!mail.delivered && process.env.NODE_ENV !== 'production') {
        return res.json({ success: true, message, devToken: token, devLink: link });
      }
    }

    res.json({ success: true, message });
  } catch (err) { next(err); }
};

exports.adminResetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    const admin = await Admin.findOne({
      adminResetToken: sha256(token),
      adminResetExpires: { $gt: new Date() },
    }).select('+adminResetToken +adminResetExpires');

    if (!admin) {
      return res.status(400).json({ success: false, message: 'Invalid or expired token' });
    }

    admin.password = password;
    admin.adminResetToken = undefined;
    admin.adminResetExpires = undefined;
    admin.refreshToken = null; // revoke every active session
    await admin.save();

    req.admin = admin;
    auditAuth(req, 'admin.password_reset', String(admin._id), admin.email);
    res.json({ success: true, message: 'Password reset successful' });
  } catch (err) { next(err); }
};

exports.adminMe = async (req, res) => {
  res.json({ success: true, data: req.admin });
};
