const jwt = require('jsonwebtoken');

const signToken = (payload) => jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const setAuthCookie = (res, token, cookieName = process.env.COOKIE_NAME || 'nykaa_token') => {
  res.cookie(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
};

const clearAuthCookie = (res, cookieName = process.env.COOKIE_NAME || 'nykaa_token') => {
  res.clearCookie(cookieName, { path: '/' });
};

// ---------------------------------------------------------------------------
// Admin auth cookies (access + rotating refresh token)
// ---------------------------------------------------------------------------

const ADMIN_ACCESS_COOKIE = () => process.env.COOKIE_NAME_ADMIN || 'nykaa_admin_token';
const ADMIN_REFRESH_COOKIE = () => process.env.COOKIE_NAME_ADMIN_REFRESH || 'reflect_admin_refresh';

/** Parse '12h' / '30m' / '7d' / '3600' into milliseconds (defaults to 12h). */
const parseDuration = (value, fallbackMs) => {
  const raw = String(value || '').trim();
  if (!raw) return fallbackMs;
  const match = /^(\d+)\s*([smhd])?$/i.exec(raw);
  if (!match) return fallbackMs;
  const amount = Number(match[1]);
  const unit = (match[2] || 's').toLowerCase();
  const factor = { s: 1000, m: 60000, h: 3600000, d: 86400000 }[unit];
  return amount * factor;
};

const adminAccessTtlMs = () => parseDuration(process.env.JWT_EXPIRES_IN_ADMIN, 12 * 3600 * 1000);
const adminRefreshTtlMs = () => parseDuration(process.env.JWT_EXPIRES_IN_REFRESH_ADMIN, 7 * 86400 * 1000);

/** Short-lived admin access token (TTL from JWT_EXPIRES_IN_ADMIN, default 12h). */
const signAdminAccessToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: Math.floor(adminAccessTtlMs() / 1000) });

const baseCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  path: '/',
});

const setAdminAccessCookie = (res, token) => {
  res.cookie(ADMIN_ACCESS_COOKIE(), token, { ...baseCookieOptions(), maxAge: adminAccessTtlMs() });
};

const setAdminRefreshCookie = (res, token) => {
  res.cookie(ADMIN_REFRESH_COOKIE(), token, { ...baseCookieOptions(), maxAge: adminRefreshTtlMs() });
};

const clearAdminAccessCookie = (res) => {
  res.clearCookie(ADMIN_ACCESS_COOKIE(), { path: '/' });
};

const clearAdminRefreshCookie = (res) => {
  res.clearCookie(ADMIN_REFRESH_COOKIE(), { path: '/' });
};

/** Clear BOTH admin cookies (access + refresh). */
const clearAdminAuthCookies = (res) => {
  clearAdminAccessCookie(res);
  clearAdminRefreshCookie(res);
};

module.exports = {
  signToken,
  setAuthCookie,
  clearAuthCookie,
  signAdminAccessToken,
  setAdminAccessCookie,
  setAdminRefreshCookie,
  clearAdminAccessCookie,
  clearAdminRefreshCookie,
  clearAdminAuthCookies,
  adminAccessTtlMs,
  adminRefreshTtlMs,
  ADMIN_ACCESS_COOKIE,
  ADMIN_REFRESH_COOKIE,
  parseDuration,
};
