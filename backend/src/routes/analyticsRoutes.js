const express = require('express');
const router = express.Router();
const { adminProtect } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const EmailSubscriber = require('../models/EmailSubscriber');
const Setting = require('../models/Setting');

router.use(adminProtect);
router.use(requirePermission('analytics.view'));

const DAY = 86400000;
function range(req) {
  const to = req.query.to ? new Date(req.query.to) : new Date();
  const from = req.query.from ? new Date(req.query.from) : new Date(to.getTime() - 30 * DAY);
  const validTo = Number.isNaN(to.getTime()) ? new Date() : to;
  const validFrom = Number.isNaN(from.getTime()) ? new Date(validTo.getTime() - 30 * DAY) : from;
  return { from: validFrom, to: validTo };
}
function bucket(date, groupBy) {
  const d = new Date(date);
  if (groupBy === 'month') return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  if (groupBy === 'week') {
    const monday = new Date(d);
    monday.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return monday.toISOString().slice(0, 10);
  }
  return d.toISOString().slice(0, 10);
}
function growth(current, previous) {
  if (!previous) return null;
  return +(((current - previous) / previous) * 100).toFixed(1);
}
async function ordersBetween(from, to) {
  return Order.find({ createdAt: { $gte: from, $lte: to } }).select('totals createdAt status items user').lean();
}

router.get('/overview', async (req, res) => {
  try {
    const { from, to } = range(req);
    const span = Math.max(1, to.getTime() - from.getTime());
    const [current, previous, products, customers, campaigns] = await Promise.all([
      ordersBetween(from, to),
      ordersBetween(new Date(from.getTime() - span), new Date(from.getTime() - 1)),
      Product.countDocuments({ isActive: true }),
      User.countDocuments({}),
      EmailSubscriber.countDocuments({ status: 'active' }),
    ]);
    const revenue = current.reduce((sum, order) => sum + Number(order.totals?.total || 0), 0);
    const previousRevenue = previous.reduce((sum, order) => sum + Number(order.totals?.total || 0), 0);
    const seriesMap = new Map();
    current.forEach((order) => {
      const key = bucket(order.createdAt, 'day');
      const entry = seriesMap.get(key) || { label: key, revenue: 0, orders: 0 };
      entry.revenue += Number(order.totals?.total || 0);
      entry.orders += 1;
      seriesMap.set(key, entry);
    });
    const settings = await Setting.getApp();
    res.json({ success: true, data: {
      revenue, orders: current.length, customers, products, subscribers: campaigns,
      aov: current.length ? +(revenue / current.length).toFixed(2) : 0,
      growth: { revenue: growth(revenue, previousRevenue), orders: growth(current.length, previous.length) },
      series: [...seriesMap.values()].sort((a, b) => a.label.localeCompare(b.label)),
      range: { from, to }, currency: settings?.gst?.currencySymbol || '₹',
    } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.get('/sales', async (req, res) => {
  try {
    const { from, to } = range(req);
    const groupBy = ['day', 'week', 'month'].includes(req.query.groupBy) ? req.query.groupBy : 'day';
    const orders = await ordersBetween(from, to);
    const buckets = new Map();
    orders.forEach((order) => {
      const key = bucket(order.createdAt, groupBy);
      const entry = buckets.get(key) || { label: key, revenue: 0, orders: 0, units: 0 };
      entry.revenue += Number(order.totals?.total || 0);
      entry.orders += 1;
      entry.units += (order.items || []).reduce((sum, item) => sum + Number(item.qty || item.quantity || 0), 0);
      buckets.set(key, entry);
    });
    const series = [...buckets.values()].sort((a, b) => a.label.localeCompare(b.label));
    res.json({ success: true, data: { series, groupBy, totalRevenue: series.reduce((sum, p) => sum + p.revenue, 0), totalOrders: orders.length } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.get('/traffic', async (req, res) => {
  try {
    const { from, to } = range(req);
    const orders = await ordersBetween(from, to);
    // This application does not run a client analytics collector. Traffic is
    // reported as unknown rather than fabricated; conversion is derived when
    // a first-party pageView counter becomes available in settings.
    const settings = await Setting.getApp();
    const pageViews = Number(settings?.analytics?.pageViews) || null;
    res.json({ success: true, data: {
      pageViews, uniqueVisitors: Number(settings?.analytics?.uniqueVisitors) || null,
      conversionRate: pageViews ? +((orders.length / pageViews) * 100).toFixed(2) : null,
      source: pageViews ? 'settings-counter' : 'not-tracked',
      note: pageViews ? null : 'Traffic is not tracked yet. Connect a first-party analytics counter in Settings to populate this panel.',
      orders: orders.length, range: { from, to },
    } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.get('/products', async (req, res) => {
  try {
    const { from, to } = range(req);
    const orders = await ordersBetween(from, to);
    const stats = new Map();
    orders.forEach((order) => (order.items || []).forEach((item) => {
      const key = String(item.product?._id || item.product || item.name || 'unknown');
      const entry = stats.get(key) || { id: key, name: item.name || item.product?.name || 'Product', units: 0, revenue: 0, orders: 0 };
      const qty = Number(item.qty || item.quantity || 0);
      entry.units += qty;
      entry.revenue += qty * Number(item.price || 0);
      entry.orders += 1;
      stats.set(key, entry);
    }));
    const items = [...stats.values()].sort((a, b) => b.revenue - a.revenue);
    res.json({ success: true, data: items, pagination: { page: 1, limit: items.length, total: items.length, pages: 1 } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.get('/customers', async (req, res) => {
  try {
    const { from, to } = range(req);
    const orders = await ordersBetween(from, to);
    const byCustomer = new Map();
    orders.forEach((order) => {
      const id = String(order.user?._id || order.user || 'guest');
      const entry = byCustomer.get(id) || { id, name: order.user?.name || 'Guest', orders: 0, revenue: 0 };
      entry.orders += 1;
      entry.revenue += Number(order.totals?.total || 0);
      byCustomer.set(id, entry);
    });
    const customers = [...byCustomer.values()].sort((a, b) => b.revenue - a.revenue);
    res.json({ success: true, data: customers, summary: {
      newCustomers: await User.countDocuments({ createdAt: { $gte: from, $lte: to } }),
      returningCustomers: customers.filter((customer) => customer.orders > 1).length,
      totalCustomers: await User.countDocuments({}),
    } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.get('/cohorts', async (req, res) => {
  try {
    const orders = await Order.find({}).select('user createdAt total').sort({ createdAt: 1 }).lean();
    const firstOrder = new Map();
    orders.forEach((order) => {
      const id = String(order.user?._id || order.user || 'guest');
      if (!firstOrder.has(id)) firstOrder.set(id, new Date(order.createdAt));
    });
    const counts = new Map();
    orders.forEach((order) => {
      const id = String(order.user?._id || order.user || 'guest');
      const first = firstOrder.get(id);
      const cohort = `${first.getFullYear()}-${String(first.getMonth() + 1).padStart(2, '0')}`;
      const month = bucket(order.createdAt, 'month');
      const diff = (new Date(`${month}-01`).getFullYear() - first.getFullYear()) * 12
        + (new Date(`${month}-01`).getMonth() - first.getMonth());
      const key = `${cohort}|${diff}`;
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    const cohorts = {};
    counts.forEach((value, key) => {
      const [cohort, offset] = key.split('|');
      if (!cohorts[cohort]) cohorts[cohort] = { cohort, customers: 0, months: {} };
      cohorts[cohort].months[offset] = value;
    });
    Object.values(cohorts).forEach((row) => {
      row.customers = new Set(orders.filter((order) => {
        const id = String(order.user?._id || order.user || 'guest');
        return `${firstOrder.get(id).getFullYear()}-${String(firstOrder.get(id).getMonth() + 1).padStart(2, '0')}` === row.cohort;
      }).size);
    });
    res.json({ success: true, data: Object.values(cohorts).sort((a, b) => a.cohort.localeCompare(b.cohort)) });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

module.exports = router;
