import express from 'express';
import { vehicleController } from '../controllers/vehicle.controller.js';
import { vehicleUpload } from '../middlewares/multerConfig.js';

const router = express.Router();

/* -------------------------------------------------------------------------- */
/*                               VEHICLE CRUD                                 */
/* -------------------------------------------------------------------------- */
router.post('/', vehicleController.createVehicle);
router.get('/list', vehicleController.getAllVehicles);
router.get('/brand/:brandId', vehicleController.getVehiclesByBrandId);
router.get('/:vehicleId', vehicleController.getVehicleById);
router.put('/:vehicleId', vehicleController.updateVehicle);
router.delete('/:vehicleId', vehicleController.deleteVehicle);
router.get('/slug/:slug', vehicleController.getVehicleBySlug);

/* -------------------------------------------------------------------------- */
/*                            VARIANT (EMBEDDED) CRUD                         */
/* -------------------------------------------------------------------------- */
router.post('/:vehicleId/variants', vehicleController.addVariant);
router.patch('/:vehicleId/variants/:variantId', vehicleController.updateVariant);
router.delete('/:vehicleId/variants/:variantId', vehicleController.deleteVariant);

// Bulk Variants
router.post('/:vehicleId/variants/bulk', vehicleController.bulkAddVariants);
router.patch('/:vehicleId/variants/bulk', vehicleController.bulkUpdateVariants);

/* -------------------------------------------------------------------------- */
/*                               PRICES                                       */
/* -------------------------------------------------------------------------- */
router.get('/:vehicleId/variants/:variantId/city-prices', vehicleController.getCityPricesForVariant);
router.post('/:vehicleId/variants/:variantId/city-prices', vehicleController.addOrUpdateCityPrice);
router.get('/:vehicleId/variants/:variantId/cheapest-price', vehicleController.getCheapestCityPriceForVariant);
router.get('/:vehicleId/variants/:variantId/best-price', vehicleController.getBestPriceForVariant);

// Recalculate price range
router.post('/:vehicleId/recalculate-price', vehicleController.recalcVehiclePriceRange);

/* -------------------------------------------------------------------------- */
/*                               OFFERS                                       */
/* -------------------------------------------------------------------------- */
router.get('/:vehicleId/variants/:variantId/offers', vehicleController.getAllOffersForVariant);

/* -------------------------------------------------------------------------- */
/*                             REVIEWS & RATINGS                              */
/* -------------------------------------------------------------------------- */
router.get('/:vehicleId/reviews', vehicleController.getVehicleReviews);
router.get('/:vehicleId/reviews/aggregate', vehicleController.getVehicleRatingAggregate);
router.post('/:vehicleId/reviews/recalculate', vehicleController.updateVehicleRatingAggregate);

router.get('/:vehicleId/variants/:variantId/reviews', vehicleController.getVariantReviews);
router.get('/:vehicleId/variants/:variantId/reviews/aggregate', vehicleController.getVariantRatingAggregate);
router.post('/:vehicleId/variants/:variantId/reviews/recalculate', vehicleController.updateVariantRatingAggregate);

/* -------------------------------------------------------------------------- */
/*                             POPULARITY                                     */
/* -------------------------------------------------------------------------- */
router.post('/:vehicleId/popularity', vehicleController.incrementVehiclePopularity);
router.post('/:vehicleId/variants/:variantId/popularity', vehicleController.incrementVariantPopularity);
router.get('/popular', vehicleController.getPopularVariants);

/* -------------------------------------------------------------------------- */
/*                           SEARCH & FILTER                                  */
/* -------------------------------------------------------------------------- */
router.get('/search/query', vehicleController.searchVariants);
router.post('/search/filter', vehicleController.filterVariants);
router.get('/search/facets', vehicleController.getVariantFacets);

/* -------------------------------------------------------------------------- */
/*                               COMPARE                                      */
/* -------------------------------------------------------------------------- */
router.post('/compare', vehicleController.compareVehicles);
router.post('/variants/compare', vehicleController.compareVariants);

/* -------------------------------------------------------------------------- */
/*                          FULL DETAIL PAGE                                  */
/* -------------------------------------------------------------------------- */
router.get('/:vehicleId/full-detail', vehicleController.getVehicleFullDetail);

/* -------------------------------------------------------------------------- */
/*                          SIMILAR & ALTERNATIVES                            */
/* -------------------------------------------------------------------------- */
router.get('/:vehicleId/variants/:variantId/similar', vehicleController.getSimilarVariants);
router.get('/:vehicleId/variants/:variantId/alternatives', vehicleController.getAlternativeVariants);

/* -------------------------------------------------------------------------- */
/*                         LEADS & ANALYTICS                                  */
/* -------------------------------------------------------------------------- */
router.get('/:vehicleId/leads', vehicleController.getLeadsForVehicle);
router.get('/:vehicleId/analytics', vehicleController.getVehicleAnalytics);

export default router;