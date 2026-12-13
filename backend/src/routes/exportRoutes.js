const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const csv = require('csv-stringify/sync');
const { adminProtect } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');

router.use(adminProtect);

router.get('/users.csv', requirePermission('users.export'), async (req, res) => {
  try {
    const users = await User.find({}, 'name email phone role isBlocked createdAt -_id');
    const records = users.map((u) => ({
      Name: u.name,
      Email: u.email,
      Phone: u.phone || '',
      Role: u.role,
      IsBlocked: u.isBlocked ? 'Yes' : 'No',
      CreatedAt: u.createdAt.toLocaleDateString(),
    }));

    const fields = ['Name', 'Email', 'Phone', 'Role', 'IsBlocked', 'CreatedAt'];
    const csvContent = csv.stringify(records, { header: true, columns: fields });
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=users.csv');
    res.send(csvContent);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/products.csv', requirePermission('products.export'), async (req, res) => {
  try {
    const products = await Product.find({}, 'name brand price mrp isActive -_id');
    const records = products.map((p) => ({
      Name: p.name,
      Brand: p.brand,
      Price: p.price,
      MRP: p.mrp,
      IsActive: p.isActive ? 'Yes' : 'No',
    }));

    const fields = ['Name', 'Brand', 'Price', 'MRP', 'IsActive'];
    const csvContent = csv.stringify(records, { header: true, columns: fields });
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=products.csv');
    res.send(csvContent);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/orders.csv', requirePermission('orders.export'), async (req, res) => {
  try {
    const orders = await Order.find({}, 'orderNumber status totals payment createdAt -_id');
    const records = orders.map((o) => ({
      OrderNumber: o.orderNumber,
      Status: o.status,
      Payment: o.payment?.status || '',
      Total: o.totals?.total || 0,
      CreatedAt: o.createdAt.toLocaleDateString('en-IN'),
    }));

    const fields = ['OrderNumber', 'Status', 'Payment', 'Total', 'CreatedAt'];
    const csvContent = csv.stringify(records, { header: true, columns: fields });
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=orders.csv');
    res.send(csvContent);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;