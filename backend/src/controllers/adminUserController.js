const Admin = require('../models/Admin');
const {
  MODULES,
  ACTIONS,
  PERMISSIONS,
  ROLE_LIST,
  ROLE_DEFAULTS,
  ROLE_DESCRIPTIONS,
  ROLE_RANK,
  sanitizeRole,
  expandRole,
  roleHasPermission,
} = require('../config/roles');
const { audit } = require('../utils/audit');

/**
 * Admin account management (admins.* RBAC).
 *
 * Privilege model:
 *  - every mutation is rank-checked: you can never create/update/delete an
 *    account whose role ranks above your own (only superadmin touches
 *    superadmins), and you can never escalate your own role or deactivate the
 *    last active superadmin.
 *  - permissions fall back to the role defaults when omitted.
 *  - password/2FA/refresh material is never selected, never returned.
 */

// Fields returned by every endpoint (no password, no secrets, no tokens).
const SAFE_SELECT =
  'name email role permissions isActive phone lastLogin lastActiveAt twoFactor createdAt updatedAt';

const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const badRequest = (res, message) => res.status(400).json({ success: false, message });
const notFound = (res) => res.status(404).json({ success: false, message: 'Admin not found' });

const parsePagination = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));
  return { page, limit };
};

/** Rank guard: caller must not manage a strictly-higher-ranked role. */
const assertRank = (caller, targetRole) => {
  const callerRank = ROLE_RANK[sanitizeRole(caller.role)] ?? 0;
  const targetRank = ROLE_RANK[sanitizeRole(targetRole)] ?? 0;
  if (targetRank > callerRank) return 'You cannot manage an account with a higher role than your own';
  return null;
};

const countOtherActiveSuperadmins = async (excludeId) =>
  Admin.countDocuments({
    role: 'superadmin',
    isActive: true,
    ...(excludeId ? { _id: { $ne: excludeId } } : {}),
  });

// ---------------------------------------------------------------------------
// GET /roles — role catalogue with default permission sets
// ---------------------------------------------------------------------------
exports.listRoles = async (req, res, next) => {
  try {
    res.json({
      success: true,
      data: ROLE_LIST.map((role) => ({
        role,
        description: ROLE_DESCRIPTIONS[role],
        rank: ROLE_RANK[role],
        permissions: ROLE_DEFAULTS[role], // may contain wildcards
        resolved: expandRole(role),       // concrete permission strings
      })),
    });
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------------
// GET /permissions — full catalogue + boolean matrix per role
// ---------------------------------------------------------------------------
exports.getPermissionMatrix = async (req, res, next) => {
  try {
    const matrix = {};
    for (const role of ROLE_LIST) {
      matrix[role] = {};
      for (const permission of PERMISSIONS) {
        matrix[role][permission] = roleHasPermission(role, permission);
      }
    }
    res.json({
      success: true,
      data: { modules: MODULES, actions: ACTIONS, roles: ROLE_LIST, permissions: PERMISSIONS, matrix },
    });
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------------
// GET / — list admins (safe fields only)
// ---------------------------------------------------------------------------
exports.listAdmins = async (req, res, next) => {
  try {
    const { page, limit } = parsePagination(req.query);
    const filter = {};

    if (req.query.role) {
      if (!ROLE_LIST.includes(String(req.query.role))) return badRequest(res, 'Unknown role');
      filter.role = String(req.query.role);
    }
    if (req.query.isActive !== undefined && req.query.isActive !== '') {
      filter.isActive = String(req.query.isActive) === 'true';
    }
    if (req.query.q) {
      const rx = { $regex: escapeRegex(String(req.query.q).trim()), $options: 'i' };
      filter.$or = [{ name: rx }, { email: rx }];
    }

    const total = await Admin.countDocuments(filter);
    const items = await Admin.find(filter)
      .select(SAFE_SELECT)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    res.json({
      success: true,
      data: { items, total, page, pages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------------
// POST / — create admin (admins.create + superadmin/admin only)
// ---------------------------------------------------------------------------
exports.createAdmin = async (req, res, next) => {
  try {
    const caller = req.admin;
    if (!['superadmin', 'admin'].includes(caller.role)) {
      return res.status(403).json({ success: false, message: 'Only superadmin/admin can create admin accounts' });
    }

    const { name, email, password, role, permissions, phone } = req.body;
    const targetRole = sanitizeRole(role || 'admin');

    const rankError = assertRank(caller, targetRole);
    if (rankError) return badRequest(res, rankError);

    const normalizedEmail = String(email).toLowerCase();
    const existing = await Admin.findOne({ email: normalizedEmail });
    if (existing) return res.status(409).json({ success: false, message: 'Admin already exists' });

    const effectivePermissions =
      Array.isArray(permissions) && permissions.length ? permissions : expandRole(targetRole);

    const admin = await Admin.create({
      name,
      email: normalizedEmail,
      password,
      role: targetRole,
      permissions: effectivePermissions,
      phone: phone || '',
    });

    audit({
      req,
      action: 'create',
      entity: 'admins',
      entityId: String(admin._id),
      entityLabel: admin.email,
      after: admin.toJSON(),
    });

    res.status(201).json({ success: true, data: admin });
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------------
// GET /:id
// ---------------------------------------------------------------------------
exports.getAdmin = async (req, res, next) => {
  try {
    const admin = await Admin.findById(req.params.id).select(SAFE_SELECT).lean();
    if (!admin) return notFound(res);
    res.json({ success: true, data: admin });
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------------
// PUT /:id — profile / role / permissions / active flag
// ---------------------------------------------------------------------------
exports.updateAdmin = async (req, res, next) => {
  try {
    const caller = req.admin;
    const admin = await Admin.findById(req.params.id).select('+twoFactor.secret');
    if (!admin) return notFound(res);

    const isSelf = String(admin._id) === String(caller._id);
    const { name, email, role, permissions, isActive, phone } = req.body;

    // snapshot before any mutation (for the audit diff)
    const before = {
      name: admin.name,
      email: admin.email,
      role: admin.role,
      permissions: [...(admin.permissions || [])],
      isActive: admin.isActive,
      phone: admin.phone || '',
    };

    // --- role / rank guards ---
    if (role && sanitizeRole(role) !== admin.role) {
      const newRole = sanitizeRole(role);
      const callerRank = ROLE_RANK[sanitizeRole(caller.role)] ?? 0;
      const newRank = ROLE_RANK[newRole] ?? 0;
      if (isSelf && newRank > callerRank) {
        return badRequest(res, 'You cannot escalate your own role');
      }
      const rankError = assertRank(caller, newRole);
      if (rankError) return badRequest(res, rankError);
      admin.role = newRole;
      // role changed without explicit permissions -> follow the new role defaults
      if (!Array.isArray(permissions)) admin.permissions = expandRole(newRole);
    }

    // --- deactivation guards ---
    if (isActive === false) {
      if (isSelf) return badRequest(res, 'You cannot deactivate your own account');
      if (admin.role === 'superadmin' && admin.isActive) {
        const others = await countOtherActiveSuperadmins(admin._id);
        if (others === 0) return badRequest(res, 'Cannot deactivate the last active superadmin');
      }
    }

    if (name !== undefined) admin.name = name;
    if (phone !== undefined) admin.phone = phone || '';
    if (isActive !== undefined) admin.isActive = Boolean(isActive);

    if (email !== undefined) {
      const normalized = String(email).toLowerCase();
      if (normalized !== admin.email) {
        const clash = await Admin.findOne({ email: normalized, _id: { $ne: admin._id } });
        if (clash) return res.status(409).json({ success: false, message: 'Email already in use' });
        admin.email = normalized;
      }
    }

    if (Array.isArray(permissions)) admin.permissions = permissions;

    const changed = admin.modifiedPaths();
    await admin.save();

    const fresh = await Admin.findById(admin._id).select(SAFE_SELECT).lean();
    audit({
      req,
      action: 'update',
      entity: 'admins',
      entityId: String(admin._id),
      entityLabel: admin.email,
      before,
      after: fresh,
      meta: { changed },
    });

    res.json({ success: true, data: fresh });
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------------
// PUT /:id/password (admins.edit) — rotates the password and revokes sessions
// ---------------------------------------------------------------------------
exports.setAdminPassword = async (req, res, next) => {
  try {
    const caller = req.admin;
    const admin = await Admin.findById(req.params.id).select('+refreshToken');
    if (!admin) return notFound(res);

    const isSelf = String(admin._id) === String(caller._id);
    if (!isSelf) {
      const rankError = assertRank(caller, admin.role);
      if (rankError) return badRequest(res, rankError);
    }

    admin.password = req.body.password;
    admin.refreshToken = null; // force re-login everywhere
    await admin.save();

    audit({
      req,
      action: 'update',
      entity: 'admins',
      entityId: String(admin._id),
      entityLabel: admin.email,
      meta: { changed: ['password'], sessionsRevoked: true },
    });

    res.json({ success: true, message: 'Password updated' });
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------------
// PUT /:id/permissions — explicit permission override
// ---------------------------------------------------------------------------
exports.setAdminPermissions = async (req, res, next) => {
  try {
    const caller = req.admin;
    const admin = await Admin.findById(req.params.id);
    if (!admin) return notFound(res);

    const rankError = assertRank(caller, admin.role);
    if (rankError) return badRequest(res, rankError);

    const before = { permissions: admin.permissions };
    admin.permissions = req.body.permissions;
    await admin.save();

    const fresh = await Admin.findById(admin._id).select(SAFE_SELECT).lean();
    audit({
      req,
      action: 'update',
      entity: 'admins',
      entityId: String(admin._id),
      entityLabel: admin.email,
      before,
      after: { permissions: fresh.permissions },
      meta: { changed: ['permissions'] },
    });

    res.json({ success: true, data: fresh });
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------------
// DELETE /:id (admins.delete) — never self, never the last superadmin
// ---------------------------------------------------------------------------
exports.deleteAdmin = async (req, res, next) => {
  try {
    const caller = req.admin;
    const admin = await Admin.findById(req.params.id).select(SAFE_SELECT).lean();
    if (!admin) return notFound(res);

    if (String(admin._id) === String(caller._id)) {
      return badRequest(res, 'You cannot delete your own account');
    }
    const rankError = assertRank(caller, admin.role);
    if (rankError) return badRequest(res, rankError);
    if (admin.role === 'superadmin') {
      const others = await countOtherActiveSuperadmins(admin._id);
      const totalSuperadmins = await Admin.countDocuments({ role: 'superadmin', _id: { $ne: admin._id } });
      if (others === 0 && totalSuperadmins === 0) {
        return badRequest(res, 'Cannot delete the last superadmin');
      }
    }

    await Admin.deleteOne({ _id: admin._id });

    audit({
      req,
      action: 'delete',
      entity: 'admins',
      entityId: String(admin._id),
      entityLabel: admin.email,
      before: admin,
    });

    res.json({ success: true, message: 'Admin deleted' });
  } catch (err) { next(err); }
};
