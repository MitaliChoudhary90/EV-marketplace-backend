import express from 'express';
import { Router } from 'express';
import { brandController } from '../controllers/brand.controller.js';
import { userValidate, requireRole } from '../middlewares/auth.middleware.js';

const router = Router();

// ================= Brand CRUD =================

router.post('/', brandController.createBrand);
router.get('/', userValidate, brandController.getAllBrands);
router.get('/:id', brandController.getBrandById);
router.put('/:id', brandController.updateBrand);
router.delete('/:id', brandController.deleteBrand);


// ================= Dealer Management =================

// Create Dealer
router.post('/:brandId/dealers', brandController.createDealerForBrand);

// Get All Dealers for Brand
router.get('/:brandId/dealers', brandController.getBrandDealers);

// Get Dealer by ID
router.get('/:brandId/dealers/:dealerId', brandController.getDealerById);

// Update Dealer by ID
router.put('/:brandId/dealers/:dealerId', brandController.updateDealerForBrand);

// Delete Dealer by ID
router.delete('/:brandId/dealers/:dealerId', brandController.deleteDealerForBrand);

// Search Dealers by Location (city / pincode)
router.get('/:brandId/dealers/location/search', brandController.getBrandDealersByLocation);

// ================= Vehicle & Variant =================

// Get all vehicles of brand
router.get('/:id/vehicles', brandController.getBrandVehicles);

// Get all variants of brand
router.get('/:id/variants', brandController.getBrandVariants);

// Filter brand vehicles (faceted search)
router.get('/:id/vehicles/filter', brandController.filterBrandVehicles);


// ================= Offers =================

// Get all offers of brand
router.get('/:id/offers', brandController.getBrandOffers);

// Get offers on a specific vehicle
router.get('/vehicle/:vehicleId/offers', brandController.getOffersOnVehicle);

// Get offers on a specific variant
router.get('/variant/:variantId/offers', brandController.getOffersOnVariant);


// ================= Leads / Analytics / Reports =================

router.get('/:id/leads', brandController.getBrandLeads);
router.get('/:id/analytics', brandController.getBrandAnalytics);
router.get('/:id/reports', brandController.getBrandReports);


// ================= Search & Compare =================

// Search brand by name (global search)
router.get('/search/brand', brandController.searchBrandByName);

// Search vehicle by keyword inside brand
router.get('/:id/search/vehicle', brandController.searchVehicleByKeyword);

// Compare vehicles
router.post('/compare', brandController.compareVehicles);


// ================= Pricing & Dealer Inventory =================

// Get price of variant in a city (on-road price)
router.get('/cityprice', brandController.getCityPrice);

// Get dealer inventory for a vehicle (location based)
router.get('/vehicle/:vehicleId/inventory', brandController.getDealerInventoryForVehicle);


export default router;
