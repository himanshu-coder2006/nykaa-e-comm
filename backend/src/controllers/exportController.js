const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const { toCsv } = require('../utils/csv');
const { audit } = require('../utils/audit');

/**
 * CSV exports (streamed, `*.export` permission per resource).
 *
 *   GET /admin/exports/users.csv    ?q=&status=&from=&to=
 *   GET /admin/exports/products.csv ?q=&status=&from=&to=
 *   GET /admin/exports/orders.csv   ?q=&status=&from=&to=
 *   GET /admin/exports/reviews.csv  ?q=&status=&from=&to=
 *
 * Rows are written in batches through `toCsv` as the Mongo cursor advances,
 * so memory stays bounded regardless of table size. A UTF-8 BOM is prefixed
 * so Excel on Windows renders ₹ / accented characters correctly. Money is
 * exported as plain numbers (e.g. 1499.5) — no symbols or separators.
 */

const BATCH = 200;

const ORDER_STATUSES = [
  'placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned', 'refunded',
];

const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const escapeHtml = (s) =>
  String(s || '').replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[c]));

/** Shared ?from&to range on createdAt. */
const dateRange = (query, filter) => {
  if (query.from) {
    const from = new Date(query.from);
    if (Number.isNaN(from.getTime())) return 'Invalid `from` date';
    filter.createdAt = { ...filter.createdAt, $gte: from };
  }
  if (query.to) {
    const to = new Date(query.to);
    if (Number.isNaN(to.getTime())) return 'Invalid `to` date';
    // date-only `to` includes the whole day
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(query.to).trim())) to.setHours(23, 59, 59, 999);
    filter.createdAt = { ...filter.createdAt, $lte: to };
  }
  return null;
};

/**
 * Stream a cursor as CSV.
 * @param {object} opts
 * @param {import('express').Response} opts.res
 * @param {string} opts.filename
 * @param {Array<{key:string,label?:string}>} opts.columns
 * @param {AsyncIterable<any>} opts.cursor
 * @param {(doc:any)=>object} opts.mapRow
 * @param {((docs:any[])=>Promise<void>|void)} [opts.resolveBatch]
 * @param {string} opts.entity for the audit entry
 */
const streamCsv = async ({ res, filename, columns, cursor, mapRow, resolveBatch, entity }) => {
  let count = 0;
  const write = (text) =>
    new Promise((resolve) => {
      if (res.write(text)) return resolve();
      res.once('drain', resolve);
    });

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  await write('\uFEFF'); // UTF-8 BOM for Excel
  await write(toCsv([], columns));

  let batch = [];
  const flush = async () => {
    if (!batch.length) return;
    if (resolveBatch) await resolveBatch(batch);
    for (const doc of batch) {
      await write(toCsv([mapRow(doc)], columns));
      count += 1;
    }
    batch = [];
  };

  for await (const doc of cursor) {
    batch.push(doc);
    if (batch.length >= BATCH) await flush();
  }
  await flush();
  res.end();

  audit({ res, action: 'export', entity, entityLabel: `${filename} (${count} rows)`, meta: { count, filename } });
  return count;
};

// ---------------------------------------------------------------------------
// GET /users.csv
// ---------------------------------------------------------------------------
exports.exportUsers = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.q) {
      const rx = { $regex: escapeRegex(String(req.query.q).trim()), $options: 'i' };
      filter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
    }
    if (req.query.status === 'blocked') filter.isBlocked = true;
    else if (req.query.status === 'active') filter.isBlocked = false;
    else if (req.query.status) return res.status(400).json({ success: false, message: 'status must be active|blocked' });
    const rangeError = dateRange(req.query, filter);
    if (rangeError) return res.status(400).json({ success: false, message: rangeError });

    const columns = [
      { key: 'name' }, { key: 'email' }, { key: 'phone' },
      { key: 'blocked', label: 'blocked' }, { key: 'registeredAt', label: 'createdAt' },
      { key: 'lastLogin' },
    ];
    await streamCsv({
      res,
      filename: `users-${new Date().toISOString().slice(0, 10)}.csv`,
      columns,
      entity: 'users',
      cursor: User.find(filter).select('name email phone isBlocked createdAt lastLogin').sort({ createdAt: -1 }).lean().cursor(),
      mapRow: (u) => ({
        name: u.name,
        email: u.email,
        phone: u.phone || '',
        blocked: u.isBlocked ? 'yes' : 'no',
        registeredAt: u.createdAt ? new Date(u.createdAt).toISOString() : '',
        lastLogin: u.lastLogin ? new Date(u.lastLogin).toISOString() : '',
      }),
    });
  } catch (err) {
    if (!res.headersSent) next(err);
    else res.end();
  }
};

// ---------------------------------------------------------------------------
// GET /products.csv
// ---------------------------------------------------------------------------
exports.exportProducts = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.q) {
      const rx = { $regex: escapeRegex(String(req.query.q).trim()), $options: 'i' };
      filter.$or = [{ name: rx }, { slug: rx }, { sku: rx }, { brand: rx }, { category: rx }];
    }
    if (req.query.status === 'active') filter.isActive = true;
    else if (req.query.status === 'inactive') filter.isActive = false;
    else if (req.query.status) return res.status(400).json({ success: false, message: 'status must be active|inactive' });
    const rangeError = dateRange(req.query, filter);
    if (rangeError) return res.status(400).json({ success: false, message: rangeError });

    const columns = [
      { key: 'name' }, { key: 'slug' }, { key: 'sku' }, { key: 'brand' }, { key: 'category' },
      { key: 'price' }, { key: 'mrp' }, { key: 'stock' }, { key: 'active', label: 'isActive' },
      { key: 'rating' }, { key: 'createdAt' },
    ];
    await streamCsv({
      res,
      filename: `products-${new Date().toISOString().slice(0, 10)}.csv`,
      columns,
      entity: 'products',
      cursor: Product.find(filter)
        .select('name slug sku brand category price mrp stock isActive rating createdAt')
        .sort({ createdAt: -1 })
        .lean()
        .cursor(),
      mapRow: (p) => ({
        name: p.name,
        slug: p.slug,
        sku: p.sku || '',
        brand: p.brand || '',
        category: p.category || '',
        price: p.price,
        mrp: p.mrp,
        stock: p.stock,
        active: p.isActive ? 'yes' : 'no',
        rating: p.rating,
        createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : '',
      }),
    });
  } catch (err) {
    if (!res.headersSent) next(err);
    else res.end();
  }
};

// ---------------------------------------------------------------------------
// GET /orders.csv
// ---------------------------------------------------------------------------
exports.exportOrders = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.q) {
      const rx = { $regex: escapeRegex(String(req.query.q).trim()), $options: 'i' };
      filter.$or = [{ orderNumber: rx }, { 'address.city': rx }, { 'address.name': rx }, { couponCode: rx }];
    }
    if (req.query.status) {
      if (!ORDER_STATUSES.includes(String(req.query.status))) {
        return res.status(400).json({ success: false, message: `status must be one of: ${ORDER_STATUSES.join(', ')}` });
      }
      filter.status = String(req.query.status);
    }
    const rangeError = dateRange(req.query, filter);
    if (rangeError) return res.status(400).json({ success: false, message: rangeError });

    const columns = [
      { key: 'orderNumber' }, { key: 'createdAt' }, { key: 'customerName', label: 'customer' },
      { key: 'customerEmail', label: 'email' }, { key: 'phone' }, { key: 'city' }, { key: 'pincode' },
      { key: 'status' }, { key: 'paymentMode' }, { key: 'paymentStatus' },
      { key: 'items', label: 'itemCount' }, { key: 'subTotal' }, { key: 'discount' },
      { key: 'delivery' }, { key: 'total' }, { key: 'couponCode' },
    ];

    const resolveBatch = async (docs) => {
      const ids = [...new Set(docs.map((o) => String(o.user)))];
      if (!ids.length) return;
      const users = await User.find({ _id: { $in: ids } }).select('name email').lean();
      const map = new Map(users.map((u) => [String(u._id), u]));
      for (const o of docs) {
        const u = map.get(String(o.user));
        o._customerName = u ? u.name : '';
        o._customerEmail = u ? u.email : '';
      }
    };

    await streamCsv({
      res,
      filename: `orders-${new Date().toISOString().slice(0, 10)}.csv`,
      columns,
      entity: 'orders',
      resolveBatch,
      cursor: Order.find(filter)
        .select('orderNumber user items totals address status payment couponCode createdAt')
        .sort({ createdAt: -1 })
        .lean()
        .cursor(),
      mapRow: (o) => ({
        orderNumber: o.orderNumber,
        createdAt: o.createdAt ? new Date(o.createdAt).toISOString() : '',
        customerName: o._customerName || '',
        customerEmail: o._customerEmail || '',
        phone: (o.address && o.address.phone) || '',
        city: (o.address && o.address.city) || '',
        pincode: (o.address && o.address.pincode) || '',
        status: o.status,
        paymentMode: o.payment ? o.payment.mode : '',
        paymentStatus: o.payment ? o.payment.status : '',
        items: Array.isArray(o.items) ? o.items.length : 0,
        subTotal: o.totals ? o.totals.subTotal : 0,
        discount: o.totals ? o.totals.discount : 0,
        delivery: o.totals ? o.totals.delivery : 0,
        total: o.totals ? o.totals.total : 0,
        couponCode: o.couponCode || '',
      }),
    });
  } catch (err) {
    if (!res.headersSent) next(err);
    else res.end();
  }
};

// ---------------------------------------------------------------------------
// GET /reviews.csv
// ---------------------------------------------------------------------------
exports.exportReviews = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.q) {
      const rx = { $regex: escapeRegex(String(req.query.q).trim()), $options: 'i' };
      filter.$or = [{ title: rx }, { comment: rx }];
    }
    if (req.query.status === 'approved') filter.isApproved = true;
    else if (req.query.status === 'pending') filter.isApproved = false;
    else if (req.query.status) return res.status(400).json({ success: false, message: 'status must be approved|pending' });
    const rangeError = dateRange(req.query, filter);
    if (rangeError) return res.status(400).json({ success: false, message: rangeError });

    const columns = [
      { key: 'productName' }, { key: 'customer' }, { key: 'email' }, { key: 'rating' },
      { key: 'title' }, { key: 'comment' }, { key: 'approved', label: 'isApproved' }, { key: 'createdAt' },
    ];

    const resolveBatch = async (docs) => {
      const productIds = [...new Set(docs.map((r) => String(r.product)))];
      const userIds = [...new Set(docs.map((r) => String(r.user)))];
      const [products, users] = await Promise.all([
        productIds.length
          ? Product.find({ _id: { $in: productIds } }).select('name').lean()
          : Promise.resolve([]),
        userIds.length
          ? User.find({ _id: { $in: userIds } }).select('name email').lean()
          : Promise.resolve([]),
      ]);
      const pMap = new Map(products.map((p) => [String(p._id), p.name]));
      const uMap = new Map(users.map((u) => [String(u._id), u]));
      for (const r of docs) {
        r._productName = pMap.get(String(r.product)) || '';
        const u = uMap.get(String(r.user));
        r._customer = u ? u.name : '';
        r._email = u ? u.email : '';
      }
    };

    await streamCsv({
      res,
      filename: `reviews-${new Date().toISOString().slice(0, 10)}.csv`,
      columns,
      entity: 'reviews',
      resolveBatch,
      cursor: Review.find(filter)
        .select('product user rating title comment isApproved createdAt')
        .sort({ createdAt: -1 })
        .lean()
        .cursor(),
      mapRow: (r) => ({
        productName: r._productName || '',
        customer: r._customer || '',
        email: r._email || '',
        rating: r.rating,
        title: r.title || '',
        comment: escapeHtml(r.comment || ''), // strip HTML so CSV output is safe everywhere
        approved: r.isApproved ? 'yes' : 'no',
        createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : '',
      }),
    });
  } catch (err) {
    if (!res.headersSent) next(err);
    else res.end();
  }
};
