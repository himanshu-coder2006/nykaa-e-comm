const express = require('express');
const router = express.Router();
const bc = require('../controllers/brandController');
const { adminProtect } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');
const validate = require('../middleware/validate');
const { brandSchema } = require('../validators/brandValidator');

router.get('/', bc.getBrands);
router.get('/:slug', bc.getBrandBySlug);
router.post('/', adminProtect, requirePermission('brands.create'), validate(brandSchema), bc.createBrand);
router.put('/:id', adminProtect, requirePermission('brands.edit'), bc.updateBrand);
router.delete('/:id', adminProtect, requirePermission('brands.delete'), bc.deleteBrand);

module.exports = router;