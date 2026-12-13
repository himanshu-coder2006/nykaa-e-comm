const express = require('express');
const router = express.Router();
const b = require('../controllers/bannerController');
const { adminProtect } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');

router.get('/', b.getBanners);
router.post('/', adminProtect, requirePermission('settings.edit'), b.createBanner);
router.put('/:id', adminProtect, requirePermission('settings.edit'), b.updateBanner);
router.delete('/:id', adminProtect, requirePermission('settings.edit'), b.deleteBanner);

module.exports = router;
