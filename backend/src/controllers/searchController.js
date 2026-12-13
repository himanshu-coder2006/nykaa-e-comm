const mongoose = require('mongoose');

/**
 * Global admin search (⌘K box).
 *
 * GET /admin/search?q=term  — adminProtect, `q` must be >= 2 chars.
 *
 * Searches Product, Order, User, Brand, Category, EmailSubscriber and
 * CrmLead (group B's model — accessed defensively through
 * `mongoose.model()` so a not-yet-registered model simply skips instead of
 * crashing the endpoint). Returns `{ items: [{ type, title, subtitle, href, meta }] }`
 * capped at 5 hits per type.
 */

const MAX_PER_TYPE = 5;

const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Return a registered model or null — never throws for missing models. */
const modelOrNull = (name) => {
  try {
    return mongoose.model(name);
  } catch (e) {
    return null;
  }
};

const push = (items, hit) => {
  if (hit && items.length < MAX_PER_TYPE) items.push(hit);
};

exports.globalSearch = async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    if (q.length < 2) return res.json({ success: true, data: { items: [], query: q } });

    const rx = { $regex: escapeRegex(q), $options: 'i' };
    const items = [];

    // --- products ---
    const Product = modelOrNull('Product');
    if (Product) {
      const docs = await Product.find({ $or: [{ name: rx }, { slug: rx }, { sku: rx }] })
        .select('name slug brand sku price stock isActive')
        .limit(MAX_PER_TYPE)
        .lean();
      for (const p of docs) {
        push(items, {
          type: 'product',
          title: p.name,
          subtitle: [p.sku, p.brand].filter(Boolean).join(' · ') || p.slug,
          href: `/products/${String(p._id)}`,
          meta: { id: String(p._id), slug: p.slug, price: p.price, stock: p.stock, isActive: p.isActive },
        });
      }
    }

    // --- users (customers) ---
    const User = modelOrNull('User');
    const matchedUsers = [];
    if (User) {
      const docs = await User.find({ $or: [{ name: rx }, { email: rx }, { phone: rx }] })
        .select('name email phone isBlocked')
        .limit(MAX_PER_TYPE)
        .lean();
      for (const u of docs) {
        matchedUsers.push(u);
        push(items, {
          type: 'user',
          title: u.name,
          subtitle: [u.email, u.phone].filter(Boolean).join(' · '),
          href: `/users?email=${encodeURIComponent(u.email)}`,
          meta: { id: String(u._id), email: u.email, phone: u.phone, isBlocked: u.isBlocked },
        });
      }
    }

    // --- orders (by order number, or by the owning customer's name/email) ---
    const Order = modelOrNull('Order');
    if (Order) {
      const or = [{ orderNumber: rx }];
      if (matchedUsers.length) or.push({ user: { $in: matchedUsers.map((u) => u._id) } });
      const docs = await Order.find({ $or: or })
        .select('orderNumber status totals.total user createdAt')
        .sort({ createdAt: -1 })
        .limit(MAX_PER_TYPE)
        .lean();

      // resolve customer labels for the matched orders
      const userIds = [...new Set(docs.map((o) => String(o.user)))];
      const ownerMap = new Map();
      if (User && userIds.length) {
        const owners = await User.find({ _id: { $in: userIds } }).select('name email').lean();
        for (const u of owners) ownerMap.set(String(u._id), u);
      }

      for (const o of docs) {
        const owner = ownerMap.get(String(o.user));
        push(items, {
          type: 'order',
          title: o.orderNumber,
          subtitle: owner ? `${owner.name} · ${owner.email}` : (o.status || ''),
          href: `/orders?search=${encodeURIComponent(o.orderNumber)}`,
          meta: {
            id: String(o._id),
            status: o.status,
            total: o.totals ? o.totals.total : undefined,
            createdAt: o.createdAt,
          },
        });
      }
    }

    // --- CRM leads (model may not exist yet) ---
    const CrmLead = modelOrNull('CrmLead');
    if (CrmLead) {
      const docs = await CrmLead.find({ $or: [{ name: rx }, { company: rx }, { email: rx }] })
        .select('name company email phone stage status')
        .limit(MAX_PER_TYPE)
        .lean();
      for (const lead of docs) {
        push(items, {
          type: 'lead',
          title: lead.name || lead.company || lead.email,
          subtitle: [lead.company, lead.email, lead.phone].filter(Boolean).join(' · '),
          href: `/crm?email=${encodeURIComponent(lead.email || '')}`,
          meta: { id: String(lead._id), stage: lead.stage, status: lead.status },
        });
      }
    }

    // --- email subscribers ---
    const EmailSubscriber = modelOrNull('EmailSubscriber');
    if (EmailSubscriber) {
      const docs = await EmailSubscriber.find({ $or: [{ email: rx }, { name: rx }] })
        .select('email name status source')
        .limit(MAX_PER_TYPE)
        .lean();
      for (const s of docs) {
        push(items, {
          type: 'subscriber',
          title: s.email,
          subtitle: [s.name, s.status || s.source].filter(Boolean).join(' · '),
          href: `/email?tab=subscribers&q=${encodeURIComponent(s.email)}`,
          meta: { id: String(s._id), status: s.status, source: s.source },
        });
      }
    }

    // --- brands ---
    const Brand = modelOrNull('Brand');
    if (Brand) {
      const docs = await Brand.find({ $or: [{ name: rx }, { slug: rx }] })
        .select('name slug isActive')
        .limit(MAX_PER_TYPE)
        .lean();
      for (const b of docs) {
        push(items, {
          type: 'brand',
          title: b.name,
          subtitle: b.slug,
          href: `/brands?search=${encodeURIComponent(b.slug)}`,
          meta: { id: String(b._id), slug: b.slug, isActive: b.isActive },
        });
      }
    }

    // --- categories ---
    const Category = modelOrNull('Category');
    if (Category) {
      const docs = await Category.find({
        $or: [{ title: rx }, { key: rx }, { navLabel: rx }, { 'subcategories.title': rx }],
      })
        .select('key title navLabel subcategories.title')
        .limit(MAX_PER_TYPE)
        .lean();
      for (const c of docs) {
        push(items, {
          type: 'category',
          title: c.title,
          subtitle: c.navLabel || c.key,
          href: `/categories?search=${encodeURIComponent(c.key)}`,
          meta: { id: String(c._id), key: c.key },
        });
      }
    }

    res.json({ success: true, data: { items, query: q } });
  } catch (err) { next(err); }
};
