const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

exports.salesReport = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const match = {};
    if (from || to) {
      match.createdAt = {};
      if (from) match.createdAt.$gte = new Date(from);
      if (to) { const d = new Date(to); d.setHours(23,59,59,999); match.createdAt.$lte = d; }
    }
    const paidMatch = { ...match, 'payment.status': 'paid' };
    const [summary, byDay, byStatus] = await Promise.all([
      Order.aggregate([
        { $match: match },
        { $group: { _id: null, orders: { $sum: 1 }, revenue: { $sum: { $cond: [{ $eq: ['$payment.status', 'paid'] }, '$totals.total', 0] } }, avgOrder: { $avg: '$totals.total' }, itemsSold: { $sum: { $sum: '$items.qty' } } } }
      ]),
      Order.aggregate([
        { $match: match },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, orders: { $sum: 1 }, revenue: { $sum: { $cond: [{ $eq: ['$payment.status', 'paid'] }, '$totals.total', 0] } } } },
        { $sort: { _id: 1 } },
        { $limit: 31 }
      ]),
      Order.aggregate([{ $match: match }, { $group: { _id: '$status', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    ]);
    res.json({ success: true, data: { summary: summary[0] || { orders: 0, revenue: 0, avgOrder: 0, itemsSold: 0 }, byDay, byStatus } });
  } catch (err) { next(err); }
};

exports.productReport = async (req, res, next) => {
  try {
    const rows = await Order.aggregate([
      { $match: { 'payment.status': 'paid' } },
      { $unwind: '$items' },
      { $group: { _id: '$items.product', name: { $first: '$items.name' }, brand: { $first: '$items.brand' }, units: { $sum: '$items.qty' }, revenue: { $sum: { $multiply: ['$items.qty', '$items.price'] } } } },
      { $sort: { revenue: -1 } },
      { $limit: 50 }
    ]);
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
};

exports.customerReport = async (req, res, next) => {
  try {
    const rows = await Order.aggregate([
      { $group: { _id: '$user', orders: { $sum: 1 }, spent: { $sum: { $cond: [{ $eq: ['$payment.status', 'paid'] }, '$totals.total', 0] } }, lastOrder: { $max: '$createdAt' } } },
      { $sort: { spent: -1 } },
      { $limit: 50 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
      { $project: { orders: 1, spent: 1, lastOrder: 1, name: '$user.name', email: '$user.email', phone: '$user.phone' } }
    ]);
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
};
