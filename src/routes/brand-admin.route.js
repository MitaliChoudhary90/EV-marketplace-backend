import { Router } from 'express';
import { BrandAdminController } from '../controllers/brand-admin.controller.js';

import { userValidate , requireRole } from '../middlewares/auth.middleware.js';

const router = Router();

// ✅ Brand registration (by superadmin/subadmin)
router.post('/create', userValidate, requireRole(['superadmin', 'subadmin']), BrandAdminController.createBrand);

// ✅ Brand login (public route)
router.post('/login', BrandAdminController.loginBrand);

// ✅ Get all brands (authenticated users)
router.get('/list', userValidate,  requireRole(['superadmin', 'subadmin']), BrandAdminController.getAllBrands);

// ✅ Get single brand by ID
router.get('/:id', userValidate, BrandAdminController.getBrandById);

// ✅ Update brand by ID (only superadmin or admin)
router.put('/:id', userValidate, requireRole(['superadmin', 'admin']), BrandAdminController.updateBrandById);

// ✅ Delete brand by ID (only superadmin)
router.delete('/:id', userValidate, requireRole(['superadmin']), BrandAdminController.deleteBrandById);

export default router;
