const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Inventory = require('../models/Inventory');
const Address = require('../models/Address');

const FREE_SHIPPING_THRESHOLD = 1499;
const SHIPPING_FEE = 99;

const computeTotals = (items, coupon) => {
  const mrpTotal = items.reduce((s, i) => s + i.mrp * i.qty, 0);
  const subTotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const discount = mrpTotal - subTotal;
  let couponDiscount = 0;
  if (coupon) {
    if (coupon.type === 'percent') couponDiscount = Math.round((subTotal * coupon.value) / 100);
    else couponDiscount = coupon.value;
    if (coupon.maxDiscount > 0) couponDiscount = Math.min(couponDiscount, coupon.maxDiscount);
    couponDiscount = Math.min(couponDiscount, subTotal);
  }
  const afterCoupon = subTotal - couponDiscount;
  const delivery = afterCoupon >= FREE_SHIPPING_THRESHOLD || afterCoupon === 0 ? 0 : SHIPPING_FEE;
  const total = afterCoupon + delivery;
  return { mrpTotal, subTotal, discount, couponDiscount, delivery, total };
};

exports.createOrder = async (req, res, next) => {
  try {
    const { address, paymentMode = 'cod', couponCode } = req.body;
    let cart = await Cart.findOne({ user: req.user._id });
    // Fallback: allow direct items payload (frontend cart store) when server cart is empty/stale
    if ((!cart || !cart.items.length) && Array.isArray(req.body.items) && req.body.items.length) {
      const built = [];
      for (const it of req.body.items) {
        const product = await Product.findOne(it.productId ? { _id: it.productId } : { slug: it.slug });
        if (!product) return res.status(400).json({ success: false, message: `Product not found: ${it.name || it.slug}` });
        built.push({
          product: product._id,
          slug: product.slug,
          name: product.name,
          brand: product.brand || '',
          qty: Math.min(Math.max(Number(it.qty) || 1, 1), 10),
          size: it.size || '',
          color: it.color || '',
          price: Number(product.price) || 0,
          mrp: Number(product.mrp) || Number(product.price) || 0,
          image: (product.images && product.images[0]) || it.image || '',
        });
      }
      cart = { items: built, couponCode: couponCode || null, save: async () => {} };
    }
    if (!cart || !cart.items.length) return res.status(400).json({ success: false, message: 'Cart is empty' });

    // Build address document: use existing address by _id, or create new from full data
    let addressDoc;
    if (address && address._id) {
      // Use existing saved address
      addressDoc = await Address.findOne({ _id: address._id, user: req.user._id });
      if (!addressDoc) {
        return res.status(403).json({ success: false, message: 'Shipping address does not belong to you' });
      }
    } else if (address && address.line1) {
      // Create new address from frontend data
      addressDoc = await Address.create({ ...address, user: req.user._id });
    } else {
      return res.status(400).json({ success: false, message: 'A complete shipping address is required' });
    }

    // Coupon validation (server-side only)
    let coupon = null;
    const code = couponCode || cart.couponCode;
    if (code) {
      coupon = await Coupon.findOne({ code: String(code).toUpperCase(), isActive: true });
      if (coupon) {
        if (coupon.expiresAt && coupon.expiresAt < new Date()) coupon = null;
        if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) coupon = null;
        const sub = cart.items.reduce((s, i) => s + i.price * i.qty, 0);
        if (coupon.minOrderAmount > 0 && sub < coupon.minOrderAmount) coupon = null;
      }
    }

    const items = cart.items.map((i) => ({
      product: i.product,
      slug: i.slug,
      name: i.name,
      brand: i.brand,
      qty: i.qty,
      size: i.size,
      color: i.color,
      price: i.price,
      mrp: i.mrp,
      image: i.image,
    }));
    const totals = computeTotals(items, coupon);

    const orderNumber = `RFL${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 1000)}`;

    // Deduct stock atomically FIRST (conditional $inc is the oversell guard).
    // Track decrements so we can restock if order creation fails.
    const decremented = [];
    for (const item of cart.items) {
      const updated = await Inventory.updateOne(
        { product: item.product, $expr: { $gte: ['$quantity', item.qty] } },
        { $inc: { quantity: -item.qty } }
      );
      if (updated.matchedCount === 0) {
        // restock anything already decremented
        for (const rolled of decremented) {
          await Inventory.updateOne({ product: rolled.product }, { $inc: { quantity: rolled.qty } });
        }
        return res.status(400).json({ success: false, message: `Insufficient stock for ${item.name}` });
      }
      decremented.push({ product: item.product, qty: item.qty });
      await Product.updateOne({ _id: item.product }, { $inc: { stock: -item.qty } });
    }

    const order = await Order.create({
      orderNumber,
      user: req.user._id,
      items,
      totals,
      address: addressDoc.toObject ? addressDoc.toObject() : address,
      payment: { mode: paymentMode, status: paymentMode === 'cod' ? 'pending' : 'pending' },
      couponCode: coupon ? coupon.code : null,
      status: 'placed',
    });

    if (coupon) {
      coupon.usedCount += 1;
      await coupon.save();
    }

    // clear cart
    cart.items = [];
    cart.couponCode = null;
    await cart.save();

    res.status(201).json({ success: true, data: order });
  } catch (err) { next(err); }
};

exports.getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (err) { next(err); }
};

exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (err) { next(err); }
};

exports.cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (['shipped', 'delivered', 'cancelled', 'refunded'].includes(order.status)) {
      return res.status(400).json({ success: false, message: `Cannot cancel order in ${order.status} state` });
    }
    order.status = 'cancelled';
    order.cancelledAt = new Date();
    // restock
    for (const item of order.items) {
      await Inventory.updateOne({ product: item.product }, { $inc: { quantity: item.qty } });
      await Product.updateOne({ _id: item.product }, { $inc: { stock: item.qty } });
    }
    await order.save();
    res.json({ success: true, data: order });
  } catch (err) { next(err); }
};


