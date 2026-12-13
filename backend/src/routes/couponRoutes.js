const express = require('express');
const router = express.Router();
const a = require('../controllers/adminController');
const { adminProtect } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');
const validate = require('../middleware/validate');
const { couponSchema } = require('../validators/couponValidator');

router.get('/', adminProtect, requirePermission('coupons.view'), a.getCoupons);
router.post('/', adminProtect, requirePermission('coupons.create'), validate(couponSchema), a.createCoupon);
router.put('/:id', adminProtect, requirePermission('coupons.edit'), a.updateCoupon);
router.delete('/:id', adminProtect, requirePermission('coupons.delete'), a.deleteCoupon);

module.exports = router;