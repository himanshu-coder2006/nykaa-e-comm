const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, unique: true, index: true },
    sku: { type: String, trim: true, index: true },
    quantity: { type: Number, default: 0, min: 0 },
    reserved: { type: Number, default: 0, min: 0 },
    lowStockThreshold: { type: Number, default: 5, min: 0 },
    warehouse: { type: String, default: 'main' },
  },
  { timestamps: true }
);

inventorySchema.virtual('available').get(function () {
  return Math.max(0, this.quantity - this.reserved);
});

module.exports = mongoose.model('Inventory', inventorySchema);