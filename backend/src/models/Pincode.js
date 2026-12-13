const mongoose = require('mongoose');

/**
 * Serviceability / delivery-charge lookup per Indian pincode.
 */
const pincodeSchema = new mongoose.Schema(
  {
    pincode: {
      type: String,
      required: [true, 'Pincode is required'],
      match: [/^\d{6}$/, 'Pincode must be exactly 6 digits'],
      unique: true,
      trim: true,
      index: true,
    },
    city: { type: String, required: [true, 'City is required'], trim: true },
    state: { type: String, required: [true, 'State is required'], trim: true },
    serviceable: { type: Boolean, default: true },
    deliveryCharge: { type: Number, default: 0, min: 0 },
    codAvailable: { type: Boolean, default: false },
    codCharge: { type: Number, default: 0, min: 0 },
    etaDays: { type: Number, default: 3, min: 0, max: 60 },
    zone: {
      type: String,
      enum: ['north', 'south', 'east', 'west', 'central', 'northeast'],
      default: 'central',
    },
    pickupAvailable: { type: Boolean, default: false },
    remarks: { type: String, default: '', trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

pincodeSchema.index({ city: 'text', pincode: 'text' });

module.exports = mongoose.model('Pincode', pincodeSchema);
