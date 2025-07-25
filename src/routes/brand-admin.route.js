import { Router } from 'express';
import * as BrandController from '../controllers/brand.controller.js';
import { userValidate } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js'; 

const router = Router();



router.post('/', userValidate, requireRole(['superadmin', 'admin']), BrandController.createBrand);
router.get('/', userValidate, BrandController.getAllBrands);
router.get('/:id', userValidate, BrandController.getBrandById);
router.put('/:id', userValidate, requireRole(['superadmin', 'admin']), BrandController.updateBrandById);
router.delete('/:id', userValidate, requireRole(['superadmin']), BrandController.deleteBrandById);

export default router;
