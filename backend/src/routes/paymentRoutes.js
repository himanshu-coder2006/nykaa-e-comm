const express = require('express');
const router = express.Router();
const p = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

router.post('/razorpay/order', protect, p.createRazorpayOrder);
router.post('/razorpay/verify', protect, p.verifyPayment);
router.post('/webhook', p.webhook);

module.exports = router;