// variant.routes.js
import { Router } from 'express';
import { variantController } from '../controllers/variant.controller.js';

const router = Router();

/* -------------------------- CRUD operations -------------------------- */
router.post('/', variantController.createVariant);            // Create variant
router.get('/', variantController.getAllVariants);            // Get all (with pagination)
router.put('/:id', variantController.updateVariant);          // Update variant
router.delete('/:id', variantController.deleteVariant);       // Delete variant

/* --------------------- Search, Filter & Compare ---------------------- */
router.get('/search/query', variantController.searchVariants);        // Search by keyword
router.get('/filter/query', variantController.filterVariants);        // Filter by fuel, price, etc.
router.post('/compare/list', variantController.compareVariants);      // Compare multiple variants
router.get('/facets/query', variantController.getVariantFacets);      // Get fuelTypes, transmissions, etc.

/* ---------------------- Full Detail & Slug-based --------------------- */
router.get('/slug/:slug', variantController.getVariantBySlug);        // Fetch by SEO slug
router.get('/:id/full', variantController.getVariantFullDetails);     // Variant + vehicle + offers + prices

/* -------------------------- Price Management ------------------------- */
router.get('/:id/city-prices', variantController.getCityPricesForVariant);
router.post('/:id/city-prices', variantController.addOrUpdateCityPrice);
router.get('/:id/price/cheapest', variantController.getCheapestCityPrice);
router.get('/:id/price/best', variantController.getBestPriceForVariant);

/* ---------------------------- Offers --------------------------------- */
router.get('/:id/offers', variantController.getVariantOffers);
router.get('/:id/offers/all', variantController.getAllOffersForVariant); // Merged (variant + vehicle + brand)

/* ---------------------- Inventory & Dealers -------------------------- */
router.get('/:id/inventories', variantController.getVariantInventories);

/* --------------------- Leads, Analytics, Popularity ------------------ */
router.get('/:id/leads', variantController.getLeadsForVariant);
router.get('/:id/analytics', variantController.getVariantAnalytics);
router.post('/:id/popularity/increment', variantController.incrementVariantPopularity);

/* -------------------------- Reviews & Ratings ------------------------ */
router.get('/:id/reviews', variantController.getVariantReviews);
router.post('/:id/ratings/recalc', variantController.recalcVariantRatings);

/* ----------------------- Similar & Alternatives ---------------------- */
router.get('/:id/similar', variantController.getSimilarVariants);
router.get('/:id/alternatives', variantController.getAlternativeVariants);

/* --------------------------- Media Routes ---------------------------- */
router.get('/:id/media', variantController.getVariantMedia); // All images, videos, brochures

/* --------------------------- Popular Listing ------------------------- */
router.get('/popular/list', variantController.getPopularVariants); // Based on popularity.views

/* ---------------------------- Bulk Ops ------------------------------- */
router.post('/bulk/create', variantController.bulkCreateVariants);
router.put('/bulk/update', variantController.bulkUpdateVariants);

/* ------------------------ Admin Utilities ---------------------------- */
router.post('/vehicle/recalc-price-range', variantController.recalcVehiclePriceRangeForVariants);

/* ----------------------------- LAST: ID ------------------------------ */
router.get('/:id', variantController.getVariantById);         // Get by ID (keep this LAST)

export default router;
