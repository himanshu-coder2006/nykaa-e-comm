const Product = require('../models/Product');
const Category = require('../models/Category');
const slugify = require('../utils/slugify');

const buildQuery = (q) => {
  const filter = { isActive: true };
  if (q.category) filter.category = q.category;
  if (q.plp) filter.plp = q.plp;
  if (q.brand) filter.brand = q.brand;
  if (q.minPrice || q.maxPrice) {
    filter.price = {};
    if (q.minPrice) filter.price.$gte = Number(q.minPrice);
    if (q.maxPrice) filter.price.$lte = Number(q.maxPrice);
  }
  if (q.minDiscount) filter.discount = { $gte: Number(q.minDiscount) };
  if (q.search) filter.$text = { $search: q.search };
  if (q.color) filter['colors.name'] = q.color;
  if (q.size) filter.sizes = q.size;
  if (q.occasion) filter.occasion = q.occasion;
  if (q.fit) filter.fit = q.fit;
  return filter;
};

exports.getProducts = async (req, res, next) => {
  try {
    const { page = 1, limit = 24, sort = 'newest', featured } = req.query;
    const filter = buildQuery(req.query);
    if (featured === 'true') filter.isFeatured = true;
    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1 };
    if (sort === 'price_desc') sortObj = { price: -1 };
    if (sort === 'discount') sortObj = { discount: -1 };
    if (sort === 'popularity') sortObj = { reviews: -1 };
    if (sort === 'rating') sortObj = { rating: -1 };
    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      Product.find(filter).sort(sortObj).skip(skip).limit(Number(limit)),
      Product.countDocuments(filter),
    ]);
    res.json({ success: true, data: items, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) } });
  } catch (err) { next(err); }
};

exports.getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (err) { next(err); }
};

exports.getProductBySlug = async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (err) { next(err); }
};

exports.createProduct = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (!data.slug) data.slug = slugify(`${data.name}-${data.brand}`);
    const exists = await Product.findOne({ slug: data.slug });
    if (exists) data.slug = `${data.slug}-${Date.now().toString(36)}`;
    const product = await Product.create(data);
    res.status(201).json({ success: true, data: product });
  } catch (err) { next(err); }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (err) { next(err); }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) { next(err); }
};

exports.getFacets = async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.query.plp) filter.plp = req.query.plp;
    if (req.query.category) filter.category = req.query.category;
    const items = await Product.find(filter);
    const brands = [...new Set(items.map((p) => p.brand))].sort();
    const colors = [...new Map(items.flatMap((p) => p.colors).map((c) => [c.name, c])).values()];
    const sizes = [...new Set(items.flatMap((p) => p.sizes))];
    const occasions = [...new Set(items.flatMap((p) => p.occasion))].sort();
    const fits = [...new Set(items.map((p) => p.fit))].sort();
    const priceMin = items.length ? Math.min(...items.map((p) => p.price)) : 0;
    const priceMax = items.length ? Math.max(...items.map((p) => p.price)) : 10000;
    const discounts = [...new Set(items.map((p) => p.discount))].sort((a, b) => b - a);
    const plps = [...new Set(items.map((p) => p.plp).filter(Boolean))].sort();
    const categories = (await Category.find({ isActive: true }).select('title key').sort({ title: 1 }).lean())
      .map((category) => category.title || category.key);
    res.json({ success: true, data: { brands, categories, plps, colors, sizes, occasions, fits, priceMin, priceMax, discounts } });
  } catch (err) { next(err); }
};