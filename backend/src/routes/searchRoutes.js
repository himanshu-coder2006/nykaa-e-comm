const express = require('express');
const router = express.Router();
const { adminProtect } = require('../middleware/adminAuth');
const searchController = require('../controllers/searchController');

router.use(adminProtect);
router.get('/', searchController.globalSearch);

module.exports = router;
