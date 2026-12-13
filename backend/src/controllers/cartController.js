const Cart = require('../models/Cart');

const getCartOwner = (req) => {
  if (req.user) return { user: req.user._id };
  const sid = req.headers['x-session-id'] || req.cookies?.guest_session;
  return { sessionId: sid || null };
};

exports.getCart = async (req, res, next) => {
  try {
    const owner = getCartOwner(req);
    const query = owner.user ? { user: owner.user } : { sessionId: owner.sessionId };
    let cart = await Cart.findOne(query);
    if (!cart) cart = await Cart.create({ ...owner, items: [] });
    res.json({ success: true, data: cart });
  } catch (err) { next(err); }
};

exports.addItem = async (req, res, next) => {
  try {
    const { productId, slug, name, brand, price, mrp, image, size, color, qty = 1 } = req.body;
    const owner = getCartOwner(req);
    const query = owner.user ? { user: owner.user } : { sessionId: owner.sessionId };
    let cart = await Cart.findOne(query);
    if (!cart) cart = new Cart({ ...owner, items: [] });
    const key = (i) => `${i.slug}__${i.size}__${i.color}`;
    const incoming = { product: productId, slug, name, brand, price, mrp, image, size: size || '', color: color || '', qty: Math.min(Math.max(qty, 1), 10) };
    const existing = cart.items.find((i) => key(i) === key(incoming));
    if (existing) existing.qty = Math.min(existing.qty + incoming.qty, 10);
    else cart.items.push(incoming);
    await cart.save();
    res.json({ success: true, data: cart });
  } catch (err) { next(err); }
};

exports.updateItem = async (req, res, next) => {
  try {
    const { slug, size, color, qty } = req.body;
    const owner = getCartOwner(req);
    const query = owner.user ? { user: owner.user } : { sessionId: owner.sessionId };
    const cart = await Cart.findOne(query);
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });
    const item = cart.items.find((i) => i.slug === slug && i.size === size && i.color === color);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    if (qty <= 0) cart.items = cart.items.filter((i) => !(i.slug === slug && i.size === size && i.color === color));
    else item.qty = Math.min(Math.max(qty, 1), 10);
    await cart.save();
    res.json({ success: true, data: cart });
  } catch (err) { next(err); }
};

exports.removeItem = async (req, res, next) => {
  try {
    const { slug, size, color } = req.body;
    const owner = getCartOwner(req);
    const query = owner.user ? { user: owner.user } : { sessionId: owner.sessionId };
    const cart = await Cart.findOne(query);
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });
    cart.items = cart.items.filter((i) => !(i.slug === slug && i.size === size && i.color === color));
    await cart.save();
    res.json({ success: true, data: cart });
  } catch (err) { next(err); }
};

exports.clearCart = async (req, res, next) => {
  try {
    const owner = getCartOwner(req);
    const query = owner.user ? { user: owner.user } : { sessionId: owner.sessionId };
    const cart = await Cart.findOne(query);
    if (cart) { cart.items = []; cart.couponCode = null; await cart.save(); }
    res.json({ success: true, data: cart });
  } catch (err) { next(err); }
};

exports.applyCoupon = async (req, res, next) => {
  try {
    const { code } = req.body;
    const Coupon = require('../models/Coupon');
    const coupon = await Coupon.findOne({ code: String(code).toUpperCase(), isActive: true });
    if (!coupon) return res.status(404).json({ success: false, message: 'Invalid coupon' });
    if (coupon.expiresAt && coupon.expiresAt < new Date()) return res.status(400).json({ success: false, message: 'Coupon expired' });
    if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) return res.status(400).json({ success: false, message: 'Coupon usage limit reached' });
    const owner = getCartOwner(req);
    const query = owner.user ? { user: owner.user } : { sessionId: owner.sessionId };
    const cart = await Cart.findOne(query);
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });
    cart.couponCode = coupon.code;
    await cart.save();
    res.json({ success: true, data: cart, coupon });
  } catch (err) { next(err); }
};

exports.removeCoupon = async (req, res, next) => {
  try {
    const owner = getCartOwner(req);
    const query = owner.user ? { user: owner.user } : { sessionId: owner.sessionId };
    const cart = await Cart.findOne(query);
    if (cart) { cart.couponCode = null; await cart.save(); }
    res.json({ success: true, data: cart });
  } catch (err) { next(err); }
};

exports.mergeGuestCart = async (req, res, next) => {
  try {
    const { sessionId } = req.body;
    if (!req.user || !sessionId) return res.status(400).json({ success: false, message: 'Missing data' });
    const guestCart = await Cart.findOne({ sessionId });
    let userCart = await Cart.findOne({ user: req.user._id });
    if (!userCart) userCart = new Cart({ user: req.user._id, items: [] });
    if (guestCart) {
      for (const gi of guestCart.items) {
        const existing = userCart.items.find((i) => i.slug === gi.slug && i.size === gi.size && i.color === gi.color);
        if (existing) existing.qty = Math.min(existing.qty + gi.qty, 10);
        else userCart.items.push(gi);
      }
      if (!userCart.couponCode && guestCart.couponCode) userCart.couponCode = guestCart.couponCode;
      await guestCart.deleteOne();
    }
    await userCart.save();
    res.json({ success: true, data: userCart });
  } catch (err) { next(err); }
};