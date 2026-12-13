const express = require('express');
const router = express.Router();
const { adminProtect } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');
const settingsController = require('../controllers/settingsController');

// Public storefront branding — no auth, whitelist only (see controller).
router.get('/public', settingsController.getPublic);

// Full settings store — admin only, RBAC gated.
router.get('/admin', adminProtect, requirePermission('settings.view'), settingsController.getAdmin);
router.put('/admin', adminProtect, requirePermission('settings.edit'), settingsController.updateAdmin);

module.exports = router;
