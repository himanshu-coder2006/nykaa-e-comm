const express = require('express');
const router = express.Router();
const cc = require('../controllers/categoryController');
const { adminProtect } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');
const validate = require('../middleware/validate');
const { categorySchema } = require('../validators/categoryValidator');

router.get('/', cc.getCategories);
router.get('/:key', cc.getCategoryByKey);
router.post('/', adminProtect, requirePermission('categories.create'), validate(categorySchema), cc.createCategory);
router.put('/:id', adminProtect, requirePermission('categories.edit'), cc.updateCategory);
router.delete('/:id', adminProtect, requirePermission('categories.delete'), cc.deleteCategory);

module.exports = router;