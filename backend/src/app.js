const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const brandRoutes = require('./routes/brandRoutes');
const cartRoutes = require('./routes/cartRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const orderRoutes = require('./routes/orderRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const userRoutes = require('./routes/userRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const couponRoutes = require('./routes/couponRoutes');
const adminRoutes = require('./routes/adminRoutes');

// --- REFLECT admin extensions ---
const settingsRoutes = require('./routes/settingsRoutes');
const auditRoutes = require('./routes/auditRoutes');
const adminUserRoutes = require('./routes/adminUserRoutes');
const pincodeRoutes = require('./routes/pincodeRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const searchRoutes = require('./routes/searchRoutes');
const exportRoutes = require('./routes/exportRoutes');
const crmRoutes = require('./routes/crmRoutes');
const subscriberRoutes = require('./routes/subscriberRoutes');
const campaignRoutes = require('./routes/campaignRoutes');
const emailRoutes = require('./routes/emailRoutes');
const templateRoutes = require('./routes/templateRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const demandRoutes = require('./routes/demandRoutes');
const invoiceRoutes = require('./routes/invoiceRoutes');
const trackingRoutes = require('./routes/trackingRoutes');
const bannerRoutes = require('./routes/bannerRoutes');
const reportRoutes = require('./routes/reportRoutes');

const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();

app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: false }));
app.use(morgan('dev'));

// Raw body parser for Razorpay webhook signature verification (must run before express.json)
app.use('/api/v1/payments/webhook', express.raw({ type: '*/*' }));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(mongoSanitize());

const clientUrls = (process.env.FRONTEND_URL || process.env.CLIENT_URL || '')
  .split(',')
  .map((u) => u.trim())
  .filter(Boolean);
const adminUrls = (process.env.ADMIN_URL || '')
  .split(',')
  .map((u) => u.trim())
  .filter(Boolean);
const corsOrigins = [...clientUrls, ...adminUrls];
app.use(cors({
  origin: corsOrigins,
  credentials: true,
}));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 1000 });
app.use('/api/', limiter);

app.get('/health', (req, res) => res.json({ success: true, message: 'OK' }));

// Uploaded brand/product assets (validated by uploadRoutes)
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads'), { maxAge: '7d' }));

const API = '/api/v1';

// Public (storefront-safe) configuration
app.use(`${API}/settings`, settingsRoutes);
app.use(`${API}/banners`, bannerRoutes);

app.use(`${API}/auth`, authRoutes);
app.use(`${API}/products`, productRoutes);
app.use(`${API}/categories`, categoryRoutes);
app.use(`${API}/brands`, brandRoutes);
app.use(`${API}/cart`, cartRoutes);
app.use(`${API}/wishlist`, wishlistRoutes);
app.use(`${API}/orders`, orderRoutes);
app.use(`${API}/payments`, paymentRoutes);
app.use(`${API}/users`, userRoutes);
app.use(`${API}/reviews`, reviewRoutes);
app.use(`${API}/coupons`, couponRoutes);

// Admin extensions (each router applies adminProtect itself)
app.use(`${API}/admin/audit`, auditRoutes);
app.use(`${API}/admin/admins`, adminUserRoutes);
app.use(`${API}/admin/pincodes`, pincodeRoutes);
app.use(`${API}/admin/uploads`, uploadRoutes);
app.use(`${API}/admin/search`, searchRoutes);
app.use(`${API}/admin/exports`, exportRoutes);
app.use(`${API}/admin/leads`, crmRoutes);
app.use(`${API}/admin/subscribers`, subscriberRoutes);
app.use(`${API}/admin/campaigns`, campaignRoutes);
app.use(`${API}/admin/email`, emailRoutes);
// templateRoutes exposes /admin/templates (CRUD + send) and /admin/notifications (history)
app.use(`${API}/admin/analytics`, analyticsRoutes);
app.use(`${API}/admin/demand`, demandRoutes);
// templateRoutes: /admin/templates (CRUD + segment send) and /admin/notifications (history)
app.use(`${API}/admin`, templateRoutes);
// invoiceRoutes: /admin/orders/:id/invoice.pdf
app.use(`${API}/admin`, invoiceRoutes);

// Campaign open / click tracking (public pixels, no auth)
app.use(`${API}/email`, trackingRoutes);

app.use(`${API}/admin`, adminRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;

