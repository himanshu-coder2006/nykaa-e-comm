const express = require('express');
const router = express.Router();
const r = require('../controllers/reportController');
const { adminProtect } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');

router.use(adminProtect);
router.get('/sales', requirePermission('analytics.view'), r.salesReport);
router.get('/products', requirePermission('analytics.view'), r.productReport);
router.get('/customers', requirePermission('analytics.view'), r.customerReport);

module.exports = router;
