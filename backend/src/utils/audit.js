const AuditLog = require('../models/AuditLog');

/** Keys whose values must never appear in an audit trail. */
const SENSITIVE_KEY = /pass|secret|key|token|otp|credential|authorization/i;
const MASK = '••••';
const MAX_STRING = 500;
const MAX_CHANGES = 100;

const isPlainObject = (v) =>
  v !== null && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date) && !(v instanceof RegExp);

const clip = (v) => {
  if (typeof v === 'string' && v.length > MAX_STRING) return `${v.slice(0, MAX_STRING)}…`;
  if (v instanceof Date) return v.toISOString();
  if (typeof v === 'object' && v !== null && v._bsontype === 'ObjectId') return String(v);
  return v;
};

/** Deep copy with every sensitive-keyed value replaced by MASK. */
const maskObject = (value, key = '') => {
  if (SENSITIVE_KEY.test(key)) return MASK;
  if (value && typeof value === 'object' && typeof value.toObject === 'function') {
    return maskObject(value.toObject(), key);
  }
  if (Array.isArray(value)) return value.slice(0, 50).map((item) => maskObject(item));
  if (isPlainObject(value)) {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = maskObject(v, k);
    return out;
  }
  if (typeof value === 'object' && value !== null) return clip(String(value));
  return clip(value);
};

/**
 * Flatten a before/after pair into `{ field, from, to }` rows (dotted paths
 * for nested objects, depth-capped). Sensitive fields are masked in place.
 */
const diffObjects = (before, after, prefix = '', out = [], depth = 0) => {
  if (out.length >= MAX_CHANGES) return out;
  const a = isPlainObject(before) ? before : {};
  const b = isPlainObject(after) ? after : {};
  const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])];
  for (const key of keys) {
    if (out.length >= MAX_CHANGES) break;
    const field = prefix ? `${prefix}.${key}` : key;
    const from = a[key];
    const to = b[key];
    if (depth < 3 && isPlainObject(from) && isPlainObject(to)) {
      diffObjects(from, to, field, out, depth + 1);
      continue;
    }
    const beforeJson = JSON.stringify(from === undefined ? null : from);
    const afterJson = JSON.stringify(to === undefined ? null : to);
    if (beforeJson !== afterJson) {
      out.push({
        field,
        from: SENSITIVE_KEY.test(key) ? MASK : clip(from === undefined ? null : from),
        to: SENSITIVE_KEY.test(key) ? MASK : clip(to === undefined ? null : to),
      });
    }
  }
  return out;
};

const resolveActor = (req) => {
  if (req && req.admin) {
    return {
      refId: req.admin._id ? String(req.admin._id) : req.admin.id || '',
      name: req.admin.name || '',
      email: req.admin.email || '',
      role: req.admin.role || '',
      kind: 'admin',
    };
  }
  if (req && req.user) {
    return {
      refId: req.user._id ? String(req.user._id) : req.user.id || '',
      name: req.user.name || '',
      email: req.user.email || '',
      role: req.user.role || 'customer',
      kind: 'user',
    };
  }
  return { refId: '', name: 'system', email: '', role: 'system', kind: 'system' };
};

const resolveMeta = (req, res) => {
  const source = req || {};
  const forwarded = source.headers && source.headers['x-forwarded-for'];
  const ip =
    (typeof forwarded === 'string' && forwarded.split(',')[0].trim()) ||
    (source.ip || (res && res.socket && res.socket.remoteAddress) || '');
  const userAgent = (source.headers && source.headers['user-agent']) || '';
  return { ip, userAgent };
};

/**
 * Write an audit entry. NEVER throws — a failure to log must not break the
 * request; errors are printed to the console instead.
 *
 * @param {object} payload
 * @param {object} [payload.req] express request (actor/ip/user-agent source)
 * @param {string} payload.action e.g. 'create' | 'update' | 'delete' | 'login'
 * @param {string} payload.entity module name, e.g. 'products'
 * @param {string} [payload.entityId]
 * @param {string} [payload.entityLabel] human readable name of the record
 * @param {object} [payload.before] snapshot before the change (sensitive keys masked)
 * @param {object} [payload.after] snapshot after the change (sensitive keys masked)
 * @param {object} [payload.meta] arbitrary extra context (masked)
 * @param {object} [payload.res] fallback request context when `req` is absent
 */
const audit = async ({ req, action, entity, entityId, entityLabel, before, after, meta, res }) => {
  try {
    const { ip, userAgent } = resolveMeta(req, res);
    const changes = before !== undefined || after !== undefined
      ? diffObjects(
          before === undefined ? {} : maskObject(before),
          after === undefined ? {} : maskObject(after)
        )
      : [];
    await AuditLog.create({
      actor: resolveActor(req),
      action: String(action || 'unknown'),
      entity: String(entity || 'unknown'),
      entityId: entityId !== undefined && entityId !== null ? String(entityId) : '',
      entityLabel: entityLabel !== undefined && entityLabel !== null ? String(entityLabel) : '',
      changes,
      before: before !== undefined ? maskObject(before) : undefined,
      after: after !== undefined ? maskObject(after) : undefined,
      meta: meta !== undefined ? maskObject(meta) : undefined,
      ip,
      userAgent,
    });
  } catch (err) {
    console.error('[audit] failed to write audit log:', err && err.message);
  }
};

/** Convenience wrapper: pull actor/request context from `req`. */
const auditFromReq = (req, { action, entity, entityId, entityLabel, before, after, meta } = {}) =>
  audit({ req, action, entity, entityId, entityLabel, before, after, meta });

module.exports = { audit, auditFromReq, maskObject, diffObjects, SENSITIVE_KEY, MASK };
