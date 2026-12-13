const Wishlist = require('../models/Wishlist');

exports.getWishlist = async (req, res, next) => {
  try {
    let wl = await Wishlist.findOne({ user: req.user._id }).populate('products');
    if (!wl) wl = await Wishlist.create({ user: req.user._id, products: [] });
    res.json({ success: true, data: wl });
  } catch (err) { next(err); }
};

exports.toggle = async (req, res, next) => {
  try {
    const { productId, slug } = req.body;
    const Product = require('../models/Product');
    let product = null;
    if (productId) product = await Product.findById(productId);
    else if (slug) product = await Product.findOne({ slug });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    let wl = await Wishlist.findOne({ user: req.user._id });
    if (!wl) wl = new Wishlist({ user: req.user._id, products: [] });
    const idx = wl.products.findIndex((p) => String(p) === String(product._id));
    let added = false;
    if (idx >= 0) wl.products.splice(idx, 1);
    else { wl.products.push(product._id); added = true; }
    await wl.save();
    await wl.populate('products');
    res.json({ success: true, data: wl, added });
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const Product = require('../models/Product');
    let pid = req.params.productId;
    const bySlug = await Product.findOne({ slug: pid });
    if (bySlug) pid = bySlug._id;
    const wl = await Wishlist.findOne({ user: req.user._id });
    if (!wl) return res.status(404).json({ success: false, message: 'Wishlist not found' });
    wl.products = wl.products.filter((p) => String(p) !== String(pid));
    await wl.save();
    await wl.populate('products');
    res.json({ success: true, data: wl });
  } catch (err) { next(err); }
};

exports.clear = async (req, res, next) => {
  try {
    const wl = await Wishlist.findOne({ user: req.user._id });
    if (wl) { wl.products = []; await wl.save(); }
    res.json({ success: true, data: wl });
  } catch (err) { next(err); }
};

exports.moveToCart = async (req, res, next) => {
  try {
    const { productId, slug } = req.body;
    const Product = require('../models/Product');
    let product = null;
    if (productId) product = await Product.findById(productId);
    else if (slug) product = await Product.findOne({ slug });
    if (!product && slug) product = await Product.findOne({ slug });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    const Cart = require('../models/Cart');
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = new Cart({ user: req.user._id, items: [] });
    const line = {
      product: product._id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      price: product.price,
      mrp: product.mrp,
      image: product.images[0] || '',
      size: product.sizes[0] || '',
      color: product.colors[0]?.name || '',
      qty: 1,
    };
    const existing = cart.items.find((i) => i.slug === line.slug && i.size === line.size && i.color === line.color);
    if (existing) existing.qty = Math.min(existing.qty + 1, 10);
    else cart.items.push(line);
    await cart.save();
    const wl = await Wishlist.findOne({ user: req.user._id });
    if (wl) { wl.products = wl.products.filter((p) => String(p) !== String(productId)); await wl.save(); }
    res.json({ success: true, data: { cart, wishlist: wl } });
  } catch (err) { next(err); }
};