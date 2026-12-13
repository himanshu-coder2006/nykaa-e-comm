const express = require('express');
const router = express.Router();
const o = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

router.post('/', protect, o.createOrder);
router.get('/', protect, o.getOrders);
router.get('/:id', protect, o.getOrderById);
router.post('/:id/cancel', protect, o.cancelOrder);

module.exports = router;