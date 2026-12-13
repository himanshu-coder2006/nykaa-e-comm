const express = require('express');
const router = express.Router();
const u = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { addressSchema } = require('../validators/authValidator');

router.get('/profile', protect, u.getProfile);
router.put('/profile', protect, u.updateProfile);
router.get('/addresses', protect, u.getAddresses);
router.post('/addresses', protect, validate(addressSchema), u.addAddress);
router.put('/addresses/:id', protect, u.updateAddress);
router.delete('/addresses/:id', protect, u.deleteAddress);
router.get('/orders', protect, u.getOrderHistory);

module.exports = router;