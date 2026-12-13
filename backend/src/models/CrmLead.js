const mongoose = require('mongoose');

const STAGES = ['new', 'contacted', 'qualified', 'quoted', 'negotiation', 'won', 'lost'];
// Legacy `status` values written by earlier builds are folded into the stage enum
// so old documents keep validating and stay readable.
const LEGACY_STATUS = ['proposal', 'closed-won', 'closed-lost'];
const LEGACY_TO_STAGE = { proposal: 'quoted', 'closed-won': 'won', 'closed-lost': 'lost' };

const crmLeadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    company: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, lowercase: true, default: '', index: true },
    phone: { type: String, trim: true, default: '' },
    source: {
      type: String,
      enum: ['website', 'whatsapp', 'phone', 'email', 'referral', 'bulk-enquiry', 'import'],
      default: 'website',
    },
    type: { type: String, enum: ['lead', 'enquiry', 'quote'], default: 'lead' },
    stage: { type: String, enum: STAGES, default: 'new', index: true },
    // Derived mirror of `stage` kept for backward compatibility (old readers select `status`).
    status: { type: String, enum: [...STAGES, ...LEGACY_STATUS], default: 'new' },
    value: { type: Number, default: 0, min: 0 },
    currency: { type: String, default: 'INR' },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    assignedTo: { type: String, default: '', trim: true },
    products: [
      {
        name: { type: String, default: '' },
        qty: { type: Number, default: 1, min: 1 },
        notes: { type: String, default: '' },
        _id: false,
      },
    ],
    notes: [
      {
        text: { type: String, required: true },
        by: { type: String, default: '' },
        at: { type: Date, default: Date.now },
      },
    ],
    followUps: [
      {
        dueAt: { type: Date, required: true },
        note: { type: String, default: '' },
        done: { type: Boolean, default: false },
        doneAt: { type: Date },
      },
    ],
    tags: [{ type: String }],
    lastContactAt: { type: Date },
    nextFollowUpAt: { type: Date, index: true },
    convertedOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    sourceCampaign: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

crmLeadSchema.index({ type: 1, nextFollowUpAt: 1 });
crmLeadSchema.index({ name: 1, email: 1 });

// Derive stage from a legacy status value on old documents, mirror stage -> status,
// and keep nextFollowUpAt derived from the pending follow-ups.
crmLeadSchema.pre('save', function preSaveSync(next) {
  if (!this.stage && this.status) {
    this.stage = LEGACY_TO_STAGE[this.status] || (STAGES.includes(this.status) ? this.status : 'new');
  }
  if (this.stage) this.status = this.stage;
  const pending = (this.followUps || [])
    .filter((f) => f && !f.done && f.dueAt)
    .sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));
  this.nextFollowUpAt = pending.length ? pending[0].dueAt : null;
  next();
});

module.exports = mongoose.model('CrmLead', crmLeadSchema);
