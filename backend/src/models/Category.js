const mongoose = require('mongoose');

const subCategorySchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    blurb: { type: String, default: '' },
    image: { type: String, default: '' },
    imageGroup: { type: String, default: '' },
    plp: { type: String, required: true, trim: true, index: true },
  },
  { _id: false }
);

const categorySchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true, index: true },
    route: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    navLabel: { type: String, default: '' },
    tagline: { type: String, default: '' },
    description: { type: String, default: '' },
    heroImage: { type: String, default: '' },
    heroImageGroup: { type: String, default: '' },
    subcategories: [subCategorySchema],
    darkSection: {
      heading: { type: String, default: '' },
      body: { type: String, default: '' },
      cta: { type: String, default: '' },
      href: { type: String, default: '' },
      image: { type: String, default: '' },
    },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Category', categorySchema);