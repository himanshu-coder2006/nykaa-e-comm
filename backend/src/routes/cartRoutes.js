const express = require('express');
const router = express.Router();
const c = require('../controllers/cartController');
const { protect, optionalAuth } = require('../middleware/auth');

router.get('/', optionalAuth, c.getCart);
router.post('/items', optionalAuth, c.addItem);
router.put('/items', optionalAuth, c.updateItem);
router.delete('/items', optionalAuth, c.removeItem);
router.delete('/', optionalAuth, c.clearCart);
router.post('/coupon', optionalAuth, c.applyCoupon);
router.delete('/coupon', optionalAuth, c.removeCoupon);
router.post('/merge', protect, c.mergeGuestCart);

module.exports = router;