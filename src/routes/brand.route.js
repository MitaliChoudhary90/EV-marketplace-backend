// brand.routes.js
import express from 'express';
import { Router } from 'express';
import { brandController } from '../controllers/brand.controller.js';
import { userValidate, requireRole } from '../middlewares/auth.middleware.js';

const router = Router();

// Routes
router.post('/', brandController.createBrand);
router.get('/', userValidate, brandController.getAllBrands);
router.get('/:id', brandController.getBrandById);
router.put('/:id', brandController.updateBrand);
router.delete('/:id', brandController.deleteBrand);

// Relations
router.get('/:id/dealers', brandController.getBrandDealers);
router.get('/:id/vehicles', brandController.getBrandVehicles);
router.get('/:id/leads', brandController.getBrandLeads);
router.get('/:id/analytics', brandController.getBrandAnalytics);
router.get('/:id/reports', brandController.getBrandReports);

export default router;
