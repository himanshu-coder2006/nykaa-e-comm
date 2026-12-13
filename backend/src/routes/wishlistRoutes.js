const express = require('express');
const router = express.Router();
const w = require('../controllers/wishlistController');
const { protect } = require('../middleware/auth');

router.get('/', protect, w.getWishlist);
router.post('/toggle', protect, w.toggle);
router.delete('/:productId', protect, w.remove);
router.delete('/', protect, w.clear);
router.post('/move-to-cart', protect, w.moveToCart);

module.exports = router;