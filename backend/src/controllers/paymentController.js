const Razorpay = require('razorpay');
const crypto = require('crypto');
const Order = require('../models/Order');
const Payment = require('../models/Payment');

const getRazorpay = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) return null;
  return new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
};

exports.createRazorpayOrder = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findOne({ _id: orderId, user: req.user._id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    const rzp = getRazorpay();
    if (!rzp) return res.status(503).json({ success: false, message: 'Razorpay not configured' });
    const rzpOrder = await rzp.orders.create({
      amount: Math.round(order.totals.total * 100),
      currency: 'INR',
      receipt: order.orderNumber,
      notes: { orderId: String(order._id) },
    });
    order.payment.razorpayOrderId = rzpOrder.id;
    await order.save();
    await Payment.create({
      order: order._id,
      user: req.user._id,
      provider: 'razorpay',
      amount: order.totals.total,
      razorpayOrderId: rzpOrder.id,
      status: 'created',
    });
    res.json({ success: true, data: { keyId: process.env.RAZORPAY_KEY_ID, razorpayOrder: rzpOrder } });
  } catch (err) { next(err); }
};

exports.verifyPayment = async (req, res, next) => {
  try {
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
    if (!process.env.RAZORPAY_KEY_SECRET) return res.status(503).json({ success: false, message: 'Razorpay not configured' });
    const order = await Order.findOne({ _id: orderId, user: req.user._id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.payment.mode !== 'razorpay') return res.status(400).json({ success: false, message: 'Order is not a Razorpay order' });

    // Idempotent: already paid → return success without reprocessing
    if (order.payment.status === 'paid') {
      await Payment.updateOne(
        { razorpayOrderId },
        { $setOnInsert: { order: order._id, user: req.user._id, provider: 'razorpay', amount: order.totals.total, razorpayOrderId, status: 'captured', verifiedAt: new Date() } },
        { upsert: true }
      );
      return res.json({ success: true, data: order, message: 'Payment already verified' });
    }

    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');
    if (expected !== razorpaySignature) {
      order.payment.status = 'failed';
      await order.save();
      return res.status(400).json({ success: false, message: 'Payment verification failed' });
    }
    order.payment.status = 'paid';
    order.payment.razorpayPaymentId = razorpayPaymentId;
    order.payment.razorpaySignature = razorpaySignature;
    order.status = 'confirmed';
    await order.save();
    await Payment.updateOne(
      { razorpayOrderId },
      { $set: { status: 'captured', razorpayPaymentId, razorpaySignature, verifiedAt: new Date() }, $setOnInsert: { order: order._id, user: req.user._id, provider: 'razorpay', amount: order.totals.total } },
      { upsert: true }
    );
    res.json({ success: true, data: order });
  } catch (err) { next(err); }
};

exports.webhook = async (req, res, next) => {
  try {
    // Raw body signature verification (req.body is a Buffer when express.raw middleware is used)
    const rawBody = Buffer.isBuffer(req.body)
      ? req.body.toString('utf8')
      : typeof req.body === 'string'
        ? req.body
        : JSON.stringify(req.body || {});

    const signature = req.headers['x-razorpay-signature'];
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (secret && signature) {
      const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
      if (expected !== signature) return res.status(400).json({ success: false, message: 'Invalid webhook signature' });
    }

    const payload = Buffer.isBuffer(req.body) ? JSON.parse(rawBody) : (req.body || {});
    const event = payload?.event;

    if (event === 'payment.captured') {
      const rzpOrderId = payload?.payload?.payment?.entity?.order_id;
      const order = await Order.findOne({ 'payment.razorpayOrderId': rzpOrderId });
      if (order && order.payment.status !== 'paid') {
        order.payment.status = 'paid';
        order.status = 'confirmed';
        await order.save();
        await Payment.updateOne(
          { razorpayOrderId: rzpOrderId },
          { $set: { status: 'captured', verifiedAt: new Date() }, $setOnInsert: { order: order._id, user: order.user, provider: 'razorpay', amount: order.totals.total } },
          { upsert: true }
        );
      }
    }
    if (event === 'payment.failed') {
      const rzpOrderId = payload?.payload?.payment?.entity?.order_id;
      const order = await Order.findOne({ 'payment.razorpayOrderId': rzpOrderId });
      if (order && order.payment.status !== 'failed') {
        order.payment.status = 'failed';
        await order.save();
      }
    }
    res.json({ success: true });
  } catch (err) { next(err); }
};