const mongoose = require('mongoose');

/**
 * Immutable audit trail. Every admin mutation writes one entry.
 *
 * `entity` is the module name (products, orders, admins, settings, ...).
 * `changes` is a flattened list of `{ field, from, to }` diffs — sensitive
 * values (passwords, API keys) must be masked by the caller before writing.
 */
const changeSchema = new mongoose.Schema(
  {
    field: { type: String, required: true },
    from: { type: mongoose.Schema.Types.Mixed },
    to: { type: mongoose.Schema.Types.Mixed },
  },
  { _id: false }
);

const actorSchema = new mongoose.Schema(
  {
    refId: { type: mongoose.Schema.Types.Mixed },
    name: { type: String, default: '' },
    email: { type: String, default: '' },
    role: { type: String, default: '' },
    kind: { type: String, enum: ['admin', 'user', 'system'], default: 'system' },
  },
  { _id: false }
);

const auditLogSchema = new mongoose.Schema(
  {
    actor: { type: actorSchema, default: () => ({}) },
    action: { type: String, required: true, trim: true, index: true },
    entity: { type: String, required: true, trim: true, index: true },
    entityId: { type: String, default: '', trim: true },
    entityLabel: { type: String, default: '', trim: true },
    before: { type: mongoose.Schema.Types.Mixed },
    after: { type: mongoose.Schema.Types.Mixed },
    changes: { type: [changeSchema], default: [] },
    meta: { type: mongoose.Schema.Types.Mixed },
    ip: { type: String, default: '' },
    userAgent: { type: String, default: '' },
  },
  { timestamps: true }
);

auditLogSchema.index({ 'actor.email': 1, entity: 1, createdAt: -1 });
auditLogSchema.index({ entity: 1, createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
