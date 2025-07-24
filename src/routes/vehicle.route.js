import { Router } from 'express';
import { vehicleController } from '../controllers/vehicle.controller.js';
import { vehicleUpload } from '../middlewares/multerConfig.js';

const router = Router();

/**
 * NOTE: Keep global/search routes BEFORE "/:id" routes to avoid conflicts.
 */

// ---------- Search / Filter / Compare ----------
router.get('/search', vehicleController.searchVehicles);
router.get('/filter', vehicleController.filterVehicles);
router.post('/compare', vehicleController.compareVehicles);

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
router.get('/:id/dealers', vehicleController.getDealersWithStockForVehicle); // ?city=Delhi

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
