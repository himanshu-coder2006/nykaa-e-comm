const express = require('express');
const router = express.Router();
const { adminProtect } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');
const validate = require('../middleware/validate');
const adminUserController = require('../controllers/adminUserController');
const {
  adminCreateSchema,
  adminUpdateSchema,
  adminPasswordSchema,
  adminPermissionsSchema,
} = require('../validators/adminUserValidator');

router.use(adminProtect);

// Catalogue endpoints — any authenticated admin needs these to render the
// role/permission UI, so they are intentionally not permission-gated.
router.get('/roles', adminUserController.listRoles);
router.get('/permissions', adminUserController.getPermissionMatrix);

router.get('/', requirePermission('admins.view'), adminUserController.listAdmins);
router.post('/', requirePermission('admins.create'), validate(adminCreateSchema), adminUserController.createAdmin);

router.get('/:id', requirePermission('admins.view'), adminUserController.getAdmin);
router.put('/:id', requirePermission('admins.edit'), validate(adminUpdateSchema), adminUserController.updateAdmin);
router.put(
  '/:id/password',
  requirePermission('admins.edit'),
  validate(adminPasswordSchema),
  adminUserController.setAdminPassword
);
router.put(
  '/:id/permissions',
  requirePermission('admins.edit'),
  validate(adminPermissionsSchema),
  adminUserController.setAdminPermissions
);
router.delete('/:id', requirePermission('admins.delete'), adminUserController.deleteAdmin);

module.exports = router;
