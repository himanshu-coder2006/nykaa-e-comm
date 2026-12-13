const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Inventory = require('../models/Inventory');
const Coupon = require('../models/Coupon');
const Review = require('../models/Review');
const Category = require('../models/Category');
const Brand = require('../models/Brand');

exports.dashboard = async (req, res, next) => {
  try {
    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);
    sevenDaysAgo.setUTCHours(0, 0, 0, 0);
    const sixMonthsAgo = new Date(now);
    sixMonthsAgo.setUTCMonth(sixMonthsAgo.getUTCMonth() - 5, 1);
    sixMonthsAgo.setUTCHours(0, 0, 0, 0);
    const sixWeeksAgo = new Date(now);
    sixWeeksAgo.setUTCDate(sixWeeksAgo.getUTCDate() - 41);
    sixWeeksAgo.setUTCHours(0, 0, 0, 0);
    const paidOrders = { 'payment.status': 'paid' };
    const [totalUsers, totalProducts, totalOrders, revenueAgg, recentOrders, lowStock, pendingOrders, dailyRevenue, dailySales, weeklySales, monthlySales, topProducts, topCategories, customerActivity] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([{ $match: paidOrders }, { $group: { _id: null, total: { $sum: '$totals.total' } } }]),
      Order.find().sort({ createdAt: -1 }).limit(10).populate('user', 'name email'),
      Inventory.find({ $expr: { $lte: ['$quantity', '$lowStockThreshold'] } }).populate('product', 'name slug'),
      Order.countDocuments({ status: { $in: ['placed', 'confirmed', 'processing'] } }),
      Order.aggregate([
        { $match: { ...paidOrders, createdAt: { $gte: sevenDaysAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$totals.total' } } },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: sevenDaysAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, orders: { $sum: 1 }, revenue: { $sum: { $cond: [{ $eq: ['$payment.status', 'paid'] }, '$totals.total', 0] } } } },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: sixWeeksAgo } } },
        { $group: { _id: { year: { $isoWeekYear: '$createdAt' }, week: { $isoWeek: '$createdAt' } }, orders: { $sum: 1 }, revenue: { $sum: { $cond: [{ $eq: ['$payment.status', 'paid'] }, '$totals.total', 0] } } } },
        { $sort: { '_id.year': 1, '_id.week': 1 } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: sixMonthsAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, orders: { $sum: 1 }, revenue: { $sum: { $cond: [{ $eq: ['$payment.status', 'paid'] }, '$totals.total', 0] } } } },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([
        { $match: paidOrders },
        { $unwind: '$items' },
        { $group: { _id: '$items.product', name: { $first: '$items.name' }, units: { $sum: '$items.qty' }, revenue: { $sum: { $multiply: ['$items.qty', '$items.price'] } } } },
        { $sort: { units: -1 } },
        { $limit: 5 },
      ]),
      Order.aggregate([
        { $match: paidOrders },
        { $unwind: '$items' },
        { $lookup: { from: Product.collection.name, localField: 'items.product', foreignField: '_id', as: 'product' } },
        { $unwind: '$product' },
        { $group: { _id: '$product.category', units: { $sum: '$items.qty' }, revenue: { $sum: { $multiply: ['$items.qty', '$items.price'] } } } },
        { $sort: { units: -1 } },
        { $limit: 5 },
      ]),
      User.find({ lastLogin: { $exists: true } }).select('name email lastLogin').sort({ lastLogin: -1 }).limit(5),
    ]);
    const revenue = revenueAgg[0]?.total || 0;
    const asSeries = (items, label) => items.map((item) => ({
      label: label(item._id),
      orders: item.orders,
      revenue: item.revenue,
    }));
    res.json({
      success: true,
      data: {
        totalUsers,
        totalProducts,
        totalOrders,
        revenue,
        pendingOrders,
        recentOrders,
        lowStock,
        dailyRevenue,
        salesOverview: {
          daily: asSeries(dailySales, (key) => key.slice(5)),
          weekly: asSeries(weeklySales, (key) => `W${key.week}`),
          monthly: asSeries(monthlySales, (key) => key.slice(5)),
        },
        topProducts,
        bestSellingCategories: topCategories,
        customerActivity,
      },
    });
  } catch (err) { next(err); }
};

exports.getProducts = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const filter = {};
    if (req.query.status === 'active') filter.isActive = true;
    if (req.query.status === 'inactive') filter.isActive = false;
    if (req.query.search) {
      const search = String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { brand: new RegExp(search, 'i') },
        { category: new RegExp(search, 'i') },
      ];
    }
    const sorts = { newest: { createdAt: -1 }, price_asc: { price: 1 }, price_desc: { price: -1 }, name: { name: 1 } };
    const sort = sorts[req.query.sort] || sorts.newest;
    const [items, total] = await Promise.all([
      Product.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
      Product.countDocuments(filter),
    ]);
    res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

const escapeRegex = (value) => String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const pageInfo = (req) => ({
  page: Math.max(1, Number(req.query.page) || 1),
  limit: Math.min(100, Math.max(1, Number(req.query.limit) || 50)),
});

exports.getCategories = async (req, res, next) => {
  try {
    const { page, limit } = pageInfo(req);
    const filter = {};
    if (req.query.search) {
      const search = new RegExp(escapeRegex(req.query.search), 'i');
      filter.$or = [{ title: search }, { key: search }, { route: search }];
    }
    if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';
    const [items, total] = await Promise.all([
      Category.find(filter).sort({ sortOrder: 1, title: 1 }).skip((page - 1) * limit).limit(limit),
      Category.countDocuments(filter),
    ]);
    res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

exports.getBrands = async (req, res, next) => {
  try {
    const { page, limit } = pageInfo(req);
    const filter = {};
    if (req.query.search) {
      const search = new RegExp(escapeRegex(req.query.search), 'i');
      filter.$or = [{ name: search }, { slug: search }, { tagline: search }];
    }
    if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';
    const [items, total] = await Promise.all([
      Brand.find(filter).sort({ name: 1 }).skip((page - 1) * limit).limit(limit),
      Brand.countDocuments(filter),
    ]);
    res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

exports.getCustomers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const filter = {};
    if (search) {
      const escaped = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [{ name: new RegExp(escaped, 'i') }, { email: new RegExp(escaped, 'i') }];
    }
    if (req.query.status === 'blocked') filter.isBlocked = true;
    if (req.query.status === 'active') filter.isBlocked = false;
    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(filter),
    ]);
    res.json({ success: true, data: items, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) } });
  } catch (err) { next(err); }
};

exports.getCustomerById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Customer not found' });
    const orders = await Order.find({ user: user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: { user, orders } });
  } catch (err) { next(err); }
};

exports.toggleBlockCustomer = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Customer not found' });
    user.isBlocked = !user.isBlocked;
    await user.save();
    res.json({ success: true, data: user });
  } catch (err) { next(err); }
};

exports.getAllOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) {
      const escaped = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const customerIds = await User.find({
        $or: [{ name: new RegExp(escaped, 'i') }, { email: new RegExp(escaped, 'i') }],
      }).distinct('_id');
      filter.$or = [{ orderNumber: new RegExp(escaped, 'i') }, { user: { $in: customerIds } }];
    }
    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).populate('user', 'name email'),
      Order.countDocuments(filter),
    ]);
    res.json({ success: true, data: items, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) } });
  } catch (err) { next(err); }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    const { status, notes } = req.body;
    const prev = order.status;
    if (status) order.status = status;
    if (notes) order.notes = notes;
    if (status === 'delivered') order.deliveredAt = new Date();
    if (status === 'cancelled' && prev !== 'cancelled') {
      order.cancelledAt = new Date();
      for (const item of order.items) {
        await Inventory.updateOne({ product: item.product }, { $inc: { quantity: item.qty } });
        await Product.updateOne({ _id: item.product }, { $inc: { stock: item.qty } });
      }
    }
    await order.save();
    res.json({ success: true, data: order });
  } catch (err) { next(err); }
};

exports.cancelOrderAdmin = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.status === 'cancelled') return res.status(400).json({ success: false, message: 'Already cancelled' });
    order.status = 'cancelled';
    order.cancelledAt = new Date();
    for (const item of order.items) {
      await Inventory.updateOne({ product: item.product }, { $inc: { quantity: item.qty } });
      await Product.updateOne({ _id: item.product }, { $inc: { stock: item.qty } });
    }
    await order.save();
    res.json({ success: true, data: order });
  } catch (err) { next(err); }
};

exports.getInventory = async (req, res, next) => {
  try {
    const { page, limit } = pageInfo(req);
    const filter = {};
    if (req.query.search) {
      const productIds = await Product.find({ name: new RegExp(escapeRegex(req.query.search), 'i') }).distinct('_id');
      const search = new RegExp(escapeRegex(req.query.search), 'i');
      filter.$or = [{ sku: search }, { product: { $in: productIds } }];
    }
    const [items, total] = await Promise.all([
      Inventory.find(filter).populate('product', 'name slug brand price').sort({ quantity: 1 }).skip((page - 1) * limit).limit(limit),
      Inventory.countDocuments(filter),
    ]);
    res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

exports.updateInventory = async (req, res, next) => {
  try {
    const quantity = Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 0) {
      return res.status(400).json({ success: false, message: 'Quantity must be a non-negative whole number' });
    }
    const product = await Product.findById(req.params.productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    const update = { quantity };
    if (req.body.lowStockThreshold !== undefined) {
      const threshold = Number(req.body.lowStockThreshold);
      if (!Number.isInteger(threshold) || threshold < 0) {
        return res.status(400).json({ success: false, message: 'Low-stock threshold must be a non-negative whole number' });
      }
      update.lowStockThreshold = threshold;
    }
    const inv = await Inventory.findOneAndUpdate(
      { product: req.params.productId },
      { $set: update },
      { new: true, upsert: true, runValidators: true }
    );
    await Product.updateOne({ _id: req.params.productId }, { $set: { stock: quantity } });
    res.json({ success: true, data: inv });
  } catch (err) { next(err); }
};

exports.createCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ success: true, data: coupon });
  } catch (err) { next(err); }
};

exports.getCoupons = async (req, res, next) => {
  try {
    const { page, limit } = pageInfo(req);
    const filter = {};
    if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';
    else if (req.query.status === 'active') filter.isActive = true;
    else if (req.query.status === 'inactive') filter.isActive = false;
    if (req.query.search) {
      const search = new RegExp(escapeRegex(req.query.search), 'i');
      filter.$or = [{ code: search }, { campaignName: search }, { description: search }];
    }
    const [items, total] = await Promise.all([
      Coupon.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Coupon.countDocuments(filter),
    ]);
    res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

exports.updateCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });
    res.json({ success: true, data: coupon });
  } catch (err) { next(err); }
};

exports.deleteCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });
    res.json({ success: true, message: 'Coupon deleted' });
  } catch (err) { next(err); }
};

exports.getReviewsAdmin = async (req, res, next) => {
  try {
    const { page, limit } = pageInfo(req);
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.search) {
      const search = new RegExp(escapeRegex(req.query.search), 'i');
      filter.$or = [{ title: search }, { comment: search }];
    }
    const [items, total] = await Promise.all([
      Review.find(filter).populate('product', 'name slug').populate('user', 'name email')
        .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Review.countDocuments(filter),
    ]);
    res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};


