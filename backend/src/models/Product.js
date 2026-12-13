const mongoose = require('mongoose');

const productColorSchema = new mongoose.Schema(
  { name: { type: String, required: true }, hex: { type: String, required: true } },
  { _id: false }
);

const productVariantSchema = new mongoose.Schema(
  {
    label: { type: String, default: '' },
    size: { type: String, default: '' },
    gsm: { type: Number, default: null },
    ply: { type: Number, default: null },
    sku: { type: String, default: '', trim: true },
    price: { type: Number, default: 0, min: 0 },
    mrp: { type: Number, default: 0, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
);

const productPriceTierSchema = new mongoose.Schema(
  {
    minQty: { type: Number, required: true, min: 1 },
    maxQty: { type: Number, default: null },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: 'text' },
    slug: { type: String, required: true, unique: true, trim: true, index: true },
    brand: { type: String, required: true, trim: true, index: true },
    brandRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand' },
    category: { type: String, required: true, trim: true, index: true },
    subcategory: { type: String, required: true, trim: true, index: true },
    plp: { type: String, required: true, trim: true, index: true },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0, max: 100 },
    sizes: [{ type: String }],
    colors: [productColorSchema],
    images: [{ type: String }],
    description: { type: String, default: '' },
    details: [{ type: String }],
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviews: { type: Number, default: 0, min: 0 },
    tags: [{ type: String }],
    occasion: [{ type: String }],
    fit: { type: String, default: 'Regular' },
    material: { type: String, default: '' },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    stock: { type: Number, default: 0, min: 0 },

    // --- REFLECT product extensions ---
    sku: { type: String, trim: true, default: null },
    gstRate: { type: Number, default: 5, min: 0, max: 28 },
    hsnCode: { type: String, default: '4819', trim: true },
    weightGrams: { type: Number, default: null, min: 0 },
    dimensions: {
      length: { type: Number, default: null },
      width: { type: Number, default: null },
      height: { type: Number, default: null },
    },
    variants: [productVariantSchema],
    priceTiers: [productPriceTierSchema],
    seo: {
      title: { type: String, default: '', trim: true },
      description: { type: String, default: '', trim: true },
      keywords: [{ type: String }],
      metaRobots: {
        type: String,
        enum: ['index,follow', 'index,nofollow', 'noindex,follow', 'noindex,nofollow'],
        default: 'index,follow',
      },
    },
    taxable: { type: Boolean, default: true },
    bulkEditAt: { type: Date, default: null },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', brand: 'text', tags: 'text', description: 'text' });
productSchema.index({ category: 1, plp: 1, price: 1 });
productSchema.index({ sku: 1 }, { sparse: true });

module.exports = mongoose.model('Product', productSchema);