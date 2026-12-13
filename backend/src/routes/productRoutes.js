const express = require('express');
const router = express.Router();
const pc = require('../controllers/productController');
const { adminProtect } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');
const validate = require('../middleware/validate');
const { productSchema } = require('../validators/productValidator');

router.get('/', pc.getProducts);
router.get('/facets', pc.getFacets);
router.get('/slug/:slug', pc.getProductBySlug);
router.get('/:id', pc.getProductById);

router.post('/', adminProtect, requirePermission('products.create'), validate(productSchema), pc.createProduct);
router.put('/:id', adminProtect, requirePermission('products.edit'), pc.updateProduct);
router.delete('/:id', adminProtect, requirePermission('products.delete'), pc.deleteProduct);

module.exports = router;