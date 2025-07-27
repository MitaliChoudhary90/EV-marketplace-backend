// src/routes/admin.routes.js

import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
// import { createAdminSchema, updateAdminSchema } from '../validators/index.js';
import { userValidate, requireRole } from '../middlewares/auth.middleware.js';

const router = Router();

// ======================
// ✅ Admin Routes (Protected)
// ======================

// Create Admin (only superadmin can do this)
router.post(
  '/create',
  userValidate,
  requireRole(['superadmin']),
//   validate(createAdminSchema),
  AdminController.createAdmin
);

// Get all Admins (only superadmin)
router.get(
  '/list',
  userValidate,
  requireRole(['superadmin']),
  AdminController.getAllAdmins
);

// Get a single Admin by ID (only superadmin)
router.get(
  '/:id',
  userValidate,
  requireRole(['superadmin']),
  AdminController.getAdmin
);

// Update Admin (only superadmin)
router.put(
  '/update',
  userValidate,
  requireRole(['superadmin']),
//   validate(updateAdminSchema),
  AdminController.updateAdmin
);

// Delete Admin (only superadmin)
router.delete(
  '/:id',
  userValidate,
  requireRole(['superadmin']),
  AdminController.deleteAdmin
);

router.patch('/update/permissions',userValidate , requireRole(['superadmin']), AdminController.updatePermissions);

export default router;
