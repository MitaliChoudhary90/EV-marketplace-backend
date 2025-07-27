import { Router } from 'express';
import { vehicleController } from '../controllers/vehicle.controller.js';
import { vehicleUpload } from '../middlewares/multerConfig.js';

const router = Router();

/**
 * NOTE: Keep global/search routes BEFORE "/:id" routes to avoid conflicts.
 *
 * Pagination: Use ?page=1&limit=10
 * Search: Use ?search=keyword (for getAllVehicles or searchVehicles)
 * Filtering: Use ?brandId=...&priceMin=...&priceMax=... (see filterVehicles)
 */

// ---------- Search / Filter / Compare ----------
router.get('/search', vehicleController.searchVehicles); 
// Example: /vehicles/search?keyword=EV&page=1&limit=10

router.get('/filter', vehicleController.filterVehicles); 
// Example: /vehicles/filter?brandId=123&priceMin=100000&page=1&limit=5

router.post('/compare', vehicleController.compareVehicles); 
// POST body: { "vehicleIds": ["id1", "id2"] }

// ---------- CRUD ----------
// Add multer middleware to handle image upload on create route
router.post('/create', vehicleUpload, vehicleController.createVehicle);

router.get('/list', vehicleController.getAllVehicles);
router.get('/brand/:brandId', vehicleController.getVehiclesByBrandId);
router.get('/:id', vehicleController.getVehicleById);
router.put('/:id', vehicleController.updateVehicle);
router.delete('/:id', vehicleController.deleteVehicle);

// ---------- Variants ----------
router.get('/:id/variants', vehicleController.getVariantsByVehicle);

// ---------- City Prices ----------
router.get('/:id/city-prices', vehicleController.getCityPricesForVehicle);
router.get('/:id/city-prices/cheapest', vehicleController.getCheapestCityPriceForVehicle);

// ---------- Offers ----------
router.get('/:id/offers', vehicleController.getOffersForVehicle);

// ---------- Dealers / Inventory ----------
router.get('/:id/dealers', vehicleController.getDealersWithStockForVehicle); 
// Example: /vehicles/:id/dealers?city=Delhi

// ---------- Leads ----------
router.get('/:id/leads', vehicleController.getLeadsForVehicle);

// ---------- Analytics ----------
router.get('/:id/analytics', vehicleController.getVehicleAnalytics);
router.post('/:id/popularity', vehicleController.incrementVehiclePopularity);

// ---------- Reviews ----------
router.get('/:id/reviews', vehicleController.getVehicleReviews);
router.get('/:id/reviews/aggregate', vehicleController.getVehicleRatingAggregate);
router.post('/:id/reviews/aggregate/rebuild', vehicleController.updateVehicleRatingAggregate);

// ---------- Price Range Recalc ----------
router.post('/:id/recalc-price-range', vehicleController.recalcVehiclePriceRange);

export default router;
