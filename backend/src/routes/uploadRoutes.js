const express = require('express');
const router = express.Router();
const { adminProtect } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');
const uploadController = require('../controllers/uploadController');

router.use(adminProtect);

// Multer (disk storage) is configured inside the controller; the error
// mapping for unsupported types / size limits happens in uploadFields.
router.post('/', requirePermission('uploads.create'), uploadController.uploadFields, uploadController.uploadFiles);
router.delete('/:name', requirePermission('uploads.delete'), uploadController.deleteFile);

module.exports = router;
