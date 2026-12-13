const mongoose = require('mongoose');

const brandSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, index: true },
    name: { type: String, required: true, trim: true, index: true },
    letter: { type: String, default: '' },
    tagline: { type: String, default: '' },
    about: { type: String, default: '' },
    image: { type: String, default: '' },
    imageGroup: { type: String, default: '' },
    categories: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Brand', brandSchema);