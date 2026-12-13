const express = require('express');
const router = express.Router();
const a = require('../controllers/adminController');
const { adminProtect, requireRole } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');

router.get('/dashboard', adminProtect, requirePermission('dashboard.view'), a.dashboard);
router.get('/products', adminProtect, requirePermission('products.view'), a.getProducts);
router.get('/categories', adminProtect, requirePermission('categories.view'), a.getCategories);
router.get('/brands', adminProtect, requirePermission('brands.view'), a.getBrands);
router.get('/customers', adminProtect, requirePermission('users.view'), a.getCustomers);
router.get('/customers/:id', adminProtect, requirePermission('users.view'), a.getCustomerById);
router.put('/customers/:id/block', adminProtect, requirePermission('users.edit'), requireRole('admin', 'superadmin'), a.toggleBlockCustomer);
router.get('/orders', adminProtect, requirePermission('orders.view'), a.getAllOrders);
router.put('/orders/:id/status', adminProtect, requirePermission('orders.edit'), a.updateOrderStatus);
router.post('/orders/:id/cancel', adminProtect, requirePermission('orders.edit'), a.cancelOrderAdmin);
router.get('/inventory', adminProtect, requirePermission('inventory.view'), a.getInventory);
router.put('/inventory/:productId', adminProtect, requirePermission('inventory.edit'), a.updateInventory);
router.get('/reviews', adminProtect, requirePermission('reviews.view'), a.getReviewsAdmin);

/* --------------------------------------------- extended order management */
const Order = require('../models/Order');
const { audit } = require('../utils/audit');
const clean = (value, max = 2000) => String(value ?? '').trim().slice(0, max);

router.get('/orders/:id', adminProtect, requirePermission('orders.view'), async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.product', 'name slug images gstRate hsnCode')
      .populate('user', 'name email phone');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.post('/orders/:id/shipment', adminProtect, requirePermission('orders.edit'), async (req, res) => {
  try {
    const { carrier, awb, trackingUrl } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    order.shipment = order.shipment || {};
    order.shipment.carrier = clean(carrier, 120);
    order.shipment.awb = clean(awb, 80);
    order.shipment.trackingUrl = /^https?:\/\//i.test(String(trackingUrl || '')) ? clean(trackingUrl, 500) : '';
    if (!order.shipment.shippedAt) order.shipment.shippedAt = new Date();
    if (order.status === 'confirmed' || order.status === 'packed' || order.status === 'processing') order.status = 'shipped';
    await order.save();
    await audit({ req, action: 'add-shipment', entity: 'orders', entityId: String(order._id), entityLabel: order.orderNumber });
    res.json({ success: true, data: order });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.post('/orders/:id/shipment-events', adminProtect, requirePermission('orders.edit'), async (req, res) => {
  try {
    const { status, place, description } = req.body;
    if (!clean(status, 80)) return res.status(400).json({ success: false, message: 'Status is required' });
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    order.shipment = order.shipment || {};
    order.shipment.events = order.shipment.events || [];
    order.shipment.events.push({ status: clean(status, 80), place: clean(place, 120), description: clean(description, 500), datetime: new Date() });
    await order.save();
    res.status(201).json({ success: true, data: order });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.post('/orders/:id/refund', adminProtect, requirePermission('orders.edit'), async (req, res) => {
  try {
    const amount = Number(req.body?.amount);
    const reason = clean(req.body?.reason, 500);
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    const max = Number(order.totals?.total || 0);
    if (!Number.isFinite(amount) || amount <= 0 || amount > max) {
      return res.status(400).json({ success: false, message: `Refund amount must be between 1 and ${max}` });
    }
    order.refund = { amount, reason, status: 'completed', processedAt: new Date(), reference: `RF-${String(order._id).slice(-8).toUpperCase()}` };
    order.payment.status = 'refunded';
    order.status = 'refunded';
    await order.save();
    await audit({ req, action: 'refund', entity: 'orders', entityId: String(order._id), entityLabel: order.orderNumber, meta: { amount } });
    res.json({ success: true, data: order });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.post('/orders/:id/notes', adminProtect, requirePermission('orders.edit'), async (req, res) => {
  try {
    const text = clean(req.body?.text, 2000);
    if (!text) return res.status(400).json({ success: false, message: 'Note text is required' });
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    order.internalNotes = order.internalNotes || [];
    order.internalNotes.push({ text, by: req.admin?.name || '', at: new Date() });
    await order.save();
    res.status(201).json({ success: true, data: order });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

module.exports = router;