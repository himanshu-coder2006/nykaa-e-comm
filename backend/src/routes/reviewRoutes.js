const express = require('express');
const router = express.Router();
const r = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
const { adminProtect } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');

router.get('/product/:productId', r.getReviews);
router.post('/product/:productId', protect, r.createReview);
router.put('/:id/status', adminProtect, requirePermission('reviews.edit'), r.updateReviewStatus);
router.delete('/:id', adminProtect, requirePermission('reviews.delete'), r.deleteReview);

module.exports = router;