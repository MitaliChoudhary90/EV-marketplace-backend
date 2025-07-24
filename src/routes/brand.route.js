import express from 'express';
import { Router } from 'express';
import { brandController } from '../controllers/brand.controller.js';
import { userValidate, requireRole } from '../middlewares/auth.middleware.js';

const router = Router();

// ================= Search & Compare =================
router.get('/search/brand', brandController.searchBrandByName);
router.get('/vehicle/:vehicleId/offers', brandController.getOffersOnVehicle);
router.get('/variant/:variantId/offers', brandController.getOffersOnVariant);
router.get('/vehicle/:vehicleId/inventory', brandController.getDealerInventoryForVehicle);
router.get('/cityprice', brandController.getCityPrice);
router.post('/compare', brandController.compareVehicles);

// ================= Brand CRUD =================
router.post('/', brandController.createBrand);
router.get('/', userValidate, brandController.getAllBrands);
router.get('/:id', brandController.getBrandById);
router.put('/:id', brandController.updateBrand);
router.delete('/:id', brandController.deleteBrand);

// ================= Dealer Management =================
router.post('/:brandId/dealers', brandController.createDealerForBrand);
router.get('/:brandId/dealers', brandController.getBrandDealers);
router.get('/:brandId/dealers/:dealerId', brandController.getDealerById);
router.put('/:brandId/dealers/:dealerId', brandController.updateDealerForBrand);
router.delete('/:brandId/dealers/:dealerId', brandController.deleteDealerForBrand);
router.get('/:brandId/dealers/location/search', brandController.getBrandDealersByLocation);

// ================= Vehicle & Variant =================
router.get('/:id/vehicles', brandController.getBrandVehicles);
router.get('/:id/variants', brandController.getBrandVariants);
router.get('/:id/vehicles/filter', brandController.filterBrandVehicles);
router.get('/:id/search/vehicle', brandController.searchVehicleByKeyword);

// ================= Offers =================
router.get('/:id/offers', brandController.getBrandOffers);

// ================= Leads / Analytics / Reports =================
router.get('/:id/leads', brandController.getBrandLeads);
router.get('/:id/analytics', brandController.getBrandAnalytics);
router.get('/:id/reports', brandController.getBrandReports);

export default router;
