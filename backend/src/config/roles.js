/**
 * Role & permission catalogue for the REFLECT admin.
 *
 * Permissions are flat strings: `<module>.<action>` (e.g. `products.edit`).
 * Wildcards are only ever stored on a ROLE's default set (never granted ad-hoc):
 *   `*`        -> every permission
 *   `module.*` -> every action on that module
 *
 * `ROLE_DEFAULTS` is the source of truth for what a freshly created admin of a
 * given role may do. Per-admin overrides live on `Admin.permissions` and are
 * always validated against `PERMISSIONS`.
 */

const MODULES = [
  'dashboard',
  'users',
  'admins',
  'brands',
  'products',
  'categories',
  'inventory',
  'pincodes',
  'coupons',
  'orders',
  'crm',
  'reviews',
  'notifications',
  'email',
  'analytics',
  'demand',
  'settings',
  'audit',
  'uploads',
  'exports',
];

const ACTIONS = ['view', 'create', 'edit', 'delete', 'export', 'manage'];

/** Flattened `module.action` list — every valid permission string. */
const PERMISSIONS = [];
for (const mod of MODULES) {
  for (const action of ACTIONS) PERMISSIONS.push(`${mod}.${action}`);
}

const ROLE_LIST = ['superadmin', 'admin', 'manager', 'support', 'content'];

/**
 * Higher rank = more powerful. Used to stop privilege escalation:
 * you can never create/edit an account whose rank is above your own,
 * and only a superadmin may touch superadmin accounts.
 */
const ROLE_RANK = { superadmin: 5, admin: 4, manager: 3, support: 2, content: 2 };

const ROLE_DESCRIPTIONS = {
  superadmin: 'Full control including admin accounts, settings and audit. Cannot be restricted.',
  admin: 'Full store administration. Admin-account creation/deletion is superadmin-only by default.',
  manager: 'Day-to-day operations: catalogue, orders, CRM, reviews, analytics. Read/write, no deletes of protected modules.',
  support: 'Customer service: view orders/customers/CRM/reviews and make limited edits.',
  content: 'Merchandising & content: products, categories, brands, review replies, templates.',
};

const RW_MODULES = [
  'products',
  'categories',
  'brands',
  'inventory',
  'pincodes',
  'coupons',
  'orders',
  'crm',
  'reviews',
  'analytics',
  'demand',
  'dashboard',
];

/**
 * Default permission sets per role. Supports `*` and `module.*` wildcards
 * (resolved by `expandPermissions` / `hasPermission`).
 *
 * - superadmin: everything (`*`).
 * - admin:      every permission EXCEPT `admins.create` and `admins.delete`
 *               (creating/removing admin accounts is superadmin-only by default;
 *               an admin can still be granted those two explicitly).
 *               `settings.view` / `settings.edit` ARE included.
 * - manager:    view+edit+export on the operational modules, users without
 *               delete, notifications/email/exports in full, settings.view but
 *               never settings.edit, no `admins.*` at all.
 * - support:    narrow read/write over the customer-service surface.
 * - content:    catalogue + review replies + templates, no commerce writes.
 */
const ROLE_DEFAULTS = {
  superadmin: ['*'],

  admin: PERMISSIONS.filter((p) => !['admins.create', 'admins.delete'].includes(p)),

  manager: [
    ...RW_MODULES.flatMap((m) => [`${m}.view`, `${m}.edit`, `${m}.export`]),
    'users.view',
    'users.edit',
    'users.export',
    'notifications.*',
    'email.*',
    'exports.*',
    'settings.view',
  ],

  support: [
    'dashboard.view',
    'users.view',
    'users.edit',
    'orders.view',
    'orders.edit',
    'orders.export',
    'crm.view',
    'crm.edit',
    'reviews.view',
    'reviews.edit',
    'coupons.view',
    'pincodes.view',
    'products.view',
    'demand.view',
  ],

  content: [
    'dashboard.view',
    'products.*',
    'categories.*',
    'brands.*',
    'reviews.view',
    'reviews.edit',
    'notifications.*',
    'email.*',
    'demand.view',
  ],
};

/** All roles (alias kept for existing imports). */
const ALL_ROLES = ROLE_LIST;

/**
 * Normalize an arbitrary string into a known role.
 * Unknown/empty roles fall back to the least-privileged write role ('content')
 * so a corrupt value can never silently gain access.
 */
const sanitizeRole = (role) => {
  const value = String(role || '').trim().toLowerCase();
  return ROLE_LIST.includes(value) ? value : 'content';
};

/**
 * Resolve a permission list (possibly containing wildcards) into the concrete
 * `module.action` strings it grants. `'*'` expands to the full catalogue.
 */
const expandPermissions = (list) => {
  const granted = new Set();
  for (const entry of Array.isArray(list) ? list : []) {
    if (entry === '*') {
      for (const p of PERMISSIONS) granted.add(p);
      continue;
    }
    const [mod, act] = String(entry).split('.');
    if (act === '*' && MODULES.includes(mod)) {
      for (const a of ACTIONS) granted.add(`${mod}.${a}`);
      continue;
    }
    if (PERMISSIONS.includes(entry)) granted.add(entry);
  }
  return [...granted].sort();
};

/** The concrete permission list a role grants by default. */
const expandRole = (role) => expandPermissions(ROLE_DEFAULTS[sanitizeRole(role)]);

/** Does this role hold this permission by default? (used by the matrix endpoint) */
const roleHasPermission = (role, permission) =>
  expandRole(role).includes(permission);

module.exports = {
  MODULES,
  ACTIONS,
  PERMISSIONS,
  ROLE_LIST,
  ALL_ROLES,
  ROLE_RANK,
  ROLE_DEFAULTS,
  ROLE_DESCRIPTIONS,
  sanitizeRole,
  expandPermissions,
  expandRole,
  roleHasPermission,
};
