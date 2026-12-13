const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const Product = require('../models/Product');
const Category = require('../models/Category');
const Brand = require('../models/Brand');
const User = require('../models/User');
const Admin = require('../models/Admin');
const Coupon = require('../models/Coupon');
const Inventory = require('../models/Inventory');
const Setting = require('../models/Setting');
const Banner = require('../models/Banner');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/reflect_fashion';

if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to run seed in production.');
  process.exit(1);
}

const hash = (pw) => bcrypt.hash(pw, 10);

/** Idempotent upsert: create if missing, otherwise update non-password fields. */
const upsertBy = async (Model, filter, doc) => {
  const existing = await Model.findOne(filter);
  if (existing) {
    Object.assign(existing, doc);
    await existing.save();
    return existing;
  }
  return Model.create(doc);
};

/**
 * Idempotent upsert for accounts that carry a hashed password.
 * Existing accounts keep their password; new accounts hash the plain password.
 */
const upsertAccount = async (Model, filter, baseDoc, plainPassword) => {
  const existing = await Model.findOne(filter);
  if (existing) {
    Object.assign(existing, baseDoc);
    await existing.save();
    return existing;
  }
  return Model.create({ ...baseDoc, password: plainPassword });
};

const data = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'seed-data.json'), 'utf8'));

const run = async () => {
  await mongoose.connect(MONGODB_URI);
  console.log('MongoDB connected for seeding');

  // --- Categories ---
  for (const c of (data.categories || [])) {
    await upsertBy(Category, { key: c.key }, c);
  }
  console.log(`Seeded ${data.categories ? data.categories.length : 0} categories`);

  // --- Brands ---
  for (const b of (data.brands || [])) {
    await upsertBy(Brand, { slug: b.slug }, b);
  }
  console.log(`Seeded ${data.brands ? data.brands.length : 0} brands`);

  // --- Products + Inventory ---
  for (const p of (data.products || [])) {
    const productDoc = {
      name: p.name,
      slug: p.slug,
      brand: p.brand,
      category: p.category,
      subcategory: p.subcategory,
      plp: p.plp,
      price: p.price,
      mrp: p.mrp,
      discount: p.discount,
      sizes: p.sizes,
      colors: p.colors,
      images: p.images,
      description: p.description,
      details: p.details,
      rating: p.rating,
      reviews: p.reviews,
      tags: p.tags,
      occasion: p.occasion,
      fit: p.fit,
      material: p.material,
      stock: p.stock || 50,
      isActive: true,
    };
    const product = await upsertBy(Product, { slug: p.slug }, productDoc);
    await upsertBy(Inventory, { product: product._id }, {
      product: product._id,
      sku: String(p.slug).toUpperCase(),
      quantity: p.stock || 50,
      reserved: 0,
      lowStockThreshold: 5,
      warehouse: 'main',
    });
  }
  console.log(`Seeded ${data.products ? data.products.length : 0} products + inventory`);

  // --- Admins (credentials driven by .env) ---
  const adminName = process.env.ADMIN_NAME || 'Super Admin';
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@nykaa.com').toLowerCase();
  const adminPasswordPlain = process.env.ADMIN_PASSWORD;
  if (!adminPasswordPlain) {
    throw new Error('ADMIN_PASSWORD must be set in .env for seeding');
  }
  const staffPasswordPlain = process.env.STAFF_PASSWORD;
  if (!staffPasswordPlain) {
    throw new Error('STAFF_PASSWORD must be set in .env for seeding');
  }

  const adminSpecs = [
    [adminName, adminEmail, 'superadmin', adminPasswordPlain],
    ['Reflect Manager', 'manager@reflect.com', 'admin', staffPasswordPlain],
    ['Reflect Ops', 'ops@reflect.com', 'manager', staffPasswordPlain],
    ['Reflect Support', 'support@reflect.com', 'support', staffPasswordPlain],
    ['Reflect Content', 'content@reflect.com', 'content', staffPasswordPlain],
  ];
  for (const [name, email, role, plainPassword] of adminSpecs) {
    await upsertAccount(Admin, { email }, { name, email, role, phone: '9876500001', isActive: true }, plainPassword);
  }
  console.log(`Seeded admins. Super admin: ${adminEmail}`);

  // --- Sample customer user (used for the storefront order-flow test) ---
  const customerEmail = 'aarav.mehta@example.com';
  const customerPasswordPlain = process.env.CUSTOMER_PASSWORD;
  if (!customerPasswordPlain) {
    throw new Error('CUSTOMER_PASSWORD must be set in .env for seeding');
  }
  await upsertAccount(User, { email: customerEmail }, {
    name: 'Aarav Mehta',
    email: customerEmail,
    phone: '9988776655',
    isBlocked: false,
  }, customerPasswordPlain);
  console.log(`Seeded customer: ${customerEmail}`);

  // --- Coupon ---
  await upsertBy(Coupon, { code: 'WELCOME10' }, {
    code: 'WELCOME10',
    type: 'percent',
    value: 10,
    minOrderAmount: 999,
    maxDiscount: 500,
    usageLimit: 0,
    perUserLimit: 1,
    expiresAt: null,
    isActive: true,
    description: 'Welcome discount',
  });
  console.log('Seeded coupon WELCOME10');

  // --- Settings ---
  await upsertBy(Setting, { key: 'store' }, {
    key: 'store',
    siteName: 'REFLECT',
    tagline: 'Refined fashion',
    supportEmail: 'support@reflect.com',
    supportPhone: '+91 98765 43210',
    gst: { gstin: '27ABCDE1234F1Z5', legalName: 'REFLECT Retail Pvt Ltd', hsnDefault: '4819', currencySymbol: '₹' },
    shipping: { defaultCharge: 99, freeAbove: 1499 },
    address: { line1: '123 Fashion Street', city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
  });
  console.log('Seeded settings');

  // --- Banners (home hero + promo) ---
  await upsertBy(Banner, { title: 'Summer Refresh' }, {
    title: 'Summer Refresh',
    subtitle: 'Up to 40% off on seasonal styles.',
    image: '',
    link: '/c/women-westernwear',
    placement: 'home-hero',
    isActive: true,
    sortOrder: 1,
  });
  await upsertBy(Banner, { title: 'New Arrivals' }, {
    title: 'New Arrivals',
    subtitle: 'Fresh drops every week.',
    image: '',
    link: '/c/women-indianwear',
    placement: 'home-promo',
    isActive: true,
    sortOrder: 2,
  });
  console.log('Seeded banners');

  await mongoose.disconnect();
  console.log('Seed complete.');
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
