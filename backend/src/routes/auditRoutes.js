const express = require('express');
const router = express.Router();
const { adminProtect } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');
const auditController = require('../controllers/auditController');

router.use(adminProtect);

// Read-only trail; every admin may see it only with `audit.view`.
router.get('/', requirePermission('audit.view'), auditController.listAuditLogs);

module.exports = router;
