const { PERMISSIONS, ROLE_DEFAULTS, sanitizeRole, expandPermissions } = require('../config/roles');
// requireRole is re-exported from adminAuth so existing imports keep working
// without duplicating the middleware implementation (adminAuth.js is shared).
const { requireRole } = require('./adminAuth');

/**
 * Does `admin` hold `permission`?
 *
 * Resolution order:
 *  1. role `superadmin` implies everything.
 *  2. explicit `Admin.permissions` when present, otherwise the role defaults.
 *  3. exact match, then `module.*`, then `*.action`, then `*`.
 *
 * @param {import('mongoose').Document|object|null} admin
 * @param {string} permission e.g. `products.edit`
 * @returns {boolean}
 */
const hasPermission = (admin, permission) => {
  if (!admin || !permission || !PERMISSIONS.includes(permission)) return false;
  if (admin.role === 'superadmin') return true;

  const stored = Array.isArray(admin.permissions) ? admin.permissions : [];
  const granted = stored.length ? stored : ROLE_DEFAULTS[sanitizeRole(admin.role)] || [];
  if (granted.includes('*')) return true;
  if (granted.includes(permission)) return true;

  const [mod, action] = permission.split('.');
  if (granted.includes(`${mod}.*`)) return true;
  if (granted.includes(`*.${action}`)) return true;
  return false;
};

/**
 * Express middleware factory. Requires an authenticated admin (adminProtect
 * must run first) that holds `permission`, else 403.
 */
const requirePermission = (permission) => (req, res, next) => {
  if (!req.admin) return res.status(401).json({ success: false, message: 'Not authorized' });
  if (!hasPermission(req.admin, permission)) {
    return res.status(403).json({ success: false, message: `Permission denied: ${permission}` });
  }
  return next();
};

/** Allow the request when the admin holds at least one of the permissions. */
const requireAnyPermission = (...permissions) => (req, res, next) => {
  if (!req.admin) return res.status(401).json({ success: false, message: 'Not authorized' });
  if (!permissions.some((p) => hasPermission(req.admin, p))) {
    return res.status(403).json({ success: false, message: `Permission denied: ${permissions.join(' or ')}` });
  }
  return next();
};

module.exports = {
  hasPermission,
  requirePermission,
  requireAnyPermission,
  requireRole,
  // handy for building the permission matrix / validating stored values
  expandPermissions,
};
