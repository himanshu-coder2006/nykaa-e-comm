const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const TWO_FACTOR_DEFAULT = { enabled: false };

/**
 * Admin staff account.
 *
 * `permissions` overrides the role defaults when non-empty (see
 * `config/roles.js`); `twoFactor` and `refreshToken` are select:false —
 * always fetch them explicitly with `.select('+twoFactor.secret +...')`.
 */
const twoFactorSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: false },
    secret: { type: String, select: false },
    // sha256 hashes of one-time recovery codes, consumed one at a time
    backupCodes: { type: [String], select: false, default: [] },
  },
  { _id: false }
);

const refreshTokenSchema = new mongoose.Schema(
  {
    hash: { type: String, select: false },
    expiresAt: { type: Date, select: false },
    issuedAt: { type: Date, select: false },
  },
  { _id: false }
);

const adminSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['superadmin', 'admin', 'manager', 'support', 'content'],
      default: 'admin',
    },
    permissions: [{ type: String }],
    phone: { type: String, default: '', trim: true },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
    lastActiveAt: { type: Date },
    twoFactor: { type: twoFactorSchema, default: () => ({ ...TWO_FACTOR_DEFAULT }) },
    refreshToken: { type: refreshTokenSchema, default: null },
    // password reset flow (hashed sha256, single use, 15 min)
    adminResetToken: { type: String, select: false },
    adminResetExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

adminSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

adminSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

adminSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshToken;
  delete obj.adminResetToken;
  delete obj.adminResetExpires;
  if (obj.twoFactor) {
    delete obj.twoFactor.secret;
    delete obj.twoFactor.backupCodes;
  }
  return obj;
};

module.exports = mongoose.model('Admin', adminSchema);
