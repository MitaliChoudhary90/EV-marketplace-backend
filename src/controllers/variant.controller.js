import mongoose from 'mongoose';

import { variantService } from '../services/variant.service.js';

export const variantController = {
  /* -------------------------- CRUD -------------------------- */
  createVariant: async (req, res, next) => {
    try {
      const variant = await variantService.createVariant(req.body);
      res.status(201).json({ success: true, variant });
    } catch (err) { next(err); }
  },

  getAllVariants: async (req, res, next) => {
    try {
      const data = await variantService.getAllVariants({}, req.query);
      res.json({ success: true, ...data });
    } catch (err) { next(err); }
  },

  getVariantById: async (req, res, next) => {
    try {
      const variant = await variantService.getVariantById(req.params.id);
      if (!variant) return res.status(404).json({ success: false, message: 'Variant not found' });
      res.json({ success: true, variant });
    } catch (err) { next(err); }
  },

  updateVariant: async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid Variant ID' });
    }

    const updated = await variantService.updateVariant(id, req.body);

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Variant not found' });
    }

    res.json({ success: true, variant: updated });
  } catch (err) {
    next(err);
  }
},

  deleteVariant: async (req, res, next) => {
    try {
      const variant = await variantService.deleteVariant(req.params.id);
      if (!variant) return res.status(404).json({ success: false, message: 'Variant not found' });
      res.json({ success: true, deleted: variant });
    } catch (err) { next(err); }
  },

  /* -------------------- Search / Filter / Compare -------------------- */
  searchVariants: async (req, res, next) => {
    try {
      const { keyword, ...options } = req.query;
      const data = await variantService.searchVariants(keyword, options);
      res.json({ success: true, ...data });
    } catch (err) { next(err); }
  },

  filterVariants: async (req, res, next) => {
    try {
      const data = await variantService.filterVariants(req.query, req.query);
      res.json({ success: true, ...data });
    } catch (err) { next(err); }
  },

  compareVariants: async (req, res, next) => {
  try {
    const { variantIds } = req.body; // expecting array in POST body
    if (!Array.isArray(variantIds) || variantIds.length === 0) {
      return res.status(400).json({ success: false, message: 'variantIds must be a non-empty array' });
    }

    const compared = await variantService.compareVariants(variantIds);
    res.json({ success: true, variants: compared });
  } catch (err) {
    next(err);
  }
},

  getVariantFacets: async (req, res, next) => {
    try {
      const data = await variantService.getVariantFacets(req.query);
      res.json({ success: true, ...data });
    } catch (err) { next(err); }
  },

  /* -------------------- Full Detail -------------------- */
  getVariantFullDetails: async (req, res, next) => {
    try {
      const data = await variantService.getVariantFullDetail(req.params.id, req.query);
      if (!data) return res.status(404).json({ success: false, message: 'Variant not found' });
      res.json({ success: true, ...data });
    } catch (err) { next(err); }
  },

  getVariantBySlug: async (req, res, next) => {
    try {
      const variant = await variantService.searchVariants(req.params.slug); // Example slug handler
      res.json({ success: true, variant });
    } catch (err) { next(err); }
  },

  /* -------------------- Price Management -------------------- */
  getCityPricesForVariant: async (req, res, next) => {
    try {
      const prices = await variantService.getCityPrices(req.params.id, req.query.city);
      res.json({ success: true, prices });
    } catch (err) { next(err); }
  },

  addOrUpdateCityPrice: async (req, res, next) => {
    try {
      const price = await variantService.setCityPriceForVariant(req.params.id, req.body);
      res.json({ success: true, price });
    } catch (err) { next(err); }
  },

  getCheapestCityPrice: async (req, res, next) => {
    try {
      const cheapest = await variantService.getCheapestCityPriceForVariant(req.params.id, req.query.city);
      res.json({ success: true, cheapest });
    } catch (err) { next(err); }
  },

  getBestPriceForVariant: async (req, res, next) => {
    try {
      const best = await variantService.getBestOnRoadPriceForVariant(req.params.id, req.query.city);
      res.json({ success: true, best });
    } catch (err) { next(err); }
  },

  /* -------------------- Offers -------------------- */
  getVariantOffers: async (req, res, next) => {
    try {
      const offers = await variantService.getOffersForVariant(req.params.id);
      res.json({ success: true, offers });
    } catch (err) { next(err); }
  },

  getAllOffersForVariant: async (req, res, next) => {
    try {
      const offers = await variantService.getAllOffersForVariant(req.params.id);
      res.json({ success: true, offers });
    } catch (err) { next(err); }
  },

  /* -------------------- Inventory -------------------- */
  getVariantInventories: async (req, res, next) => {
    try {
      const inventories = await variantService.getInventoriesForVariant(req.params.id, req.query.city);
      res.json({ success: true, inventories });
    } catch (err) { next(err); }
  },

  /* -------------------- Leads / Analytics -------------------- */
  getLeadsForVariant: async (req, res, next) => {
    try {
      const leads = await variantService.getLeadsForVariant(req.params.id);
      res.json({ success: true, leads });
    } catch (err) { next(err); }
  },

  getVariantAnalytics: async (req, res, next) => {
    try {
      const analytics = await variantService.getVariantAnalytics(req.params.id);
      res.json({ success: true, analytics });
    } catch (err) { next(err); }
  },

  incrementVariantPopularity: async (req, res, next) => {
    try {
      const updated = await variantService.incrementVariantPopularity(req.params.id, req.body.field, req.body.inc);
      res.json({ success: true, updated });
    } catch (err) { next(err); }
  },

  /* -------------------- Reviews -------------------- */
  getVariantReviews: async (req, res, next) => {
    try {
      const reviews = await variantService.getVariantReviews(req.params.id);
      res.json({ success: true, reviews });
    } catch (err) { next(err); }
  },

  recalcVariantRatings: async (req, res, next) => {
    try {
      const ratings = await variantService.updateVariantRatingAggregate(req.params.id);
      res.json({ success: true, ratings });
    } catch (err) { next(err); }
  },

  /* -------------------- Similar & Alternatives -------------------- */
  getSimilarVariants: async (req, res, next) => {
    try {
      const data = await variantService.getSimilarVariants(req.params.id);
      res.json({ success: true, data });
    } catch (err) { next(err); }
  },

  getAlternativeVariants: async (req, res, next) => {
    try {
      const data = await variantService.getAlternativeVariantsByPrice(req.params.id);
      res.json({ success: true, data });
    } catch (err) { next(err); }
  },

  /* -------------------- Media -------------------- */
  getVariantMedia: async (req, res, next) => {
    res.json({ success: true, message: "Media endpoint not implemented" });
  },

  /* -------------------- Popular Listing -------------------- */
  getPopularVariants: async (req, res, next) => {
    res.json({ success: true, message: "Popular variants not implemented" });
  },

  /* -------------------- Bulk Ops -------------------- */
  bulkCreateVariants: async (req, res, next) => {
    res.json({ success: true, message: "Bulk create not implemented" });
  },

  bulkUpdateVariants: async (req, res, next) => {
    res.json({ success: true, message: "Bulk update not implemented" });
  },

  /* -------------------- Admin -------------------- */
  recalcVehiclePriceRangeForVariants: async (req, res, next) => {
    res.json({ success: true, message: "Recalculate price range not implemented" });
  },
};
