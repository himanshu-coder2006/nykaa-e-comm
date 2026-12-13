const express = require('express');
const multer = require('multer');
const router = express.Router();
const { adminProtect } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');
const validate = require('../middleware/validate');
const pincodeController = require('../controllers/pincodeController');
const { pincodeCreateSchema, pincodeUpdateSchema } = require('../validators/pincodeValidator');

router.use(adminProtect);

// CSV upload (multipart `file`, 5 MB max) parsed into memory by multer;
// non-multipart requests simply skip it and use `req.body.csv`.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const mapMulterError = (err, req, res, next) => {
  if (err && err.name === 'MulterError') {
    return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
  }
  return next(err);
};

// GET /export.csv and GET /check must precede any /:id-style GETs.
router.get('/export.csv', requirePermission('pincodes.export'), pincodeController.exportCsv);
router.get('/check', pincodeController.checkPincode);

router.get('/', requirePermission('pincodes.view'), pincodeController.listPincodes);
router.post('/', requirePermission('pincodes.create'), validate(pincodeCreateSchema), pincodeController.createPincode);
router.post(
  '/bulk',
  requirePermission('pincodes.create'),
  upload.single('file'),
  mapMulterError,
  pincodeController.bulkImport
);
router.put('/:id', requirePermission('pincodes.edit'), validate(pincodeUpdateSchema), pincodeController.updatePincode);
router.delete('/:id', requirePermission('pincodes.delete'), pincodeController.deletePincode);

module.exports = router;
