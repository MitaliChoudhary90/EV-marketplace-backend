// src/controllers/vehicle.controller.js
import services from '../services/index.js';

const { vehicle: vehicleService } = services;

/* -------------------------------------------------------------------------- */
/* Small helpers                                                              */
/* -------------------------------------------------------------------------- */

const num = (v, d = undefined) => (v == null || v === '' ? d : Number(v));
const bool = (v, d = undefined) => {
  if (v == null) return d;
  if (typeof v === 'boolean') return v;
  return ['true', '1', 'yes'].includes(String(v).toLowerCase());
};
const arr = (v) => {
  if (!v) return [];
  if (Array.isArray(v)) return v;
  return String(v)
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
};
const pag = (q) => ({
  page: num(q.page, 1),
  limit: num(q.limit, 10),
});

/* -------------------------------------------------------------------------- */
/* Vehicle CRUD                                                               */
/* -------------------------------------------------------------------------- */

const createVehicle = async (req, res, next) => {
  try {
    const data = await vehicleService.createVehicle(req.body);
    res.status(201).json({ success: true, message: 'Vehicle created', data });
  } catch (err) {
    next(err);
  }
};

const getAllVehicles = async (req, res, next) => {
  try {
    const { page, limit } = pag(req.query);
    const { sortBy = 'insert_date', sortOrder = -1, select } = req.query;

    const data = await vehicleService.getAllVehicles(
      {},
      { page, limit, sortBy, sortOrder, select }
    );
    res.json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
};

const getVehicleById = async (req, res, next) => {
  try {
    const data = await vehicleService.getVehicleById(req.params.vehicleId);
    if (!data) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getVehicleBySlug = async (req, res, next) => {
  try {
    const data = await vehicleService.getVehicleBySlug(req.params.slug);
    if (!data) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const updateVehicle = async (req, res, next) => {
  try {
    const data = await vehicleService.updateVehicle(req.params.vehicleId, req.body);
    if (!data) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    res.json({ success: true, message: 'Vehicle updated', data });
  } catch (err) {
    next(err);
  }
};

const deleteVehicle = async (req, res, next) => {
  try {
    const data = await vehicleService.deleteVehicle(req.params.vehicleId);
    if (!data) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    res.json({ success: true, message: 'Vehicle deleted' });
  } catch (err) {
    next(err);
  }
};

const getVehiclesByBrandId = async (req, res, next) => {
  try {
    const { page, limit } = pag(req.query);
    const data = await vehicleService.getVehiclesByBrandId(req.params.brandId, { page, limit });
    res.json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
};

/* -------------------------------------------------------------------------- */
/* Variants (embedded)                                                        */
/* -------------------------------------------------------------------------- */

const addVariant = async (req, res, next) => {
  try {
    const data = await vehicleService.addVariant(req.params.vehicleId, req.body);
    res.status(201).json({ success: true, message: 'Variant added', data });
  } catch (err) {
    next(err);
  }
};

const updateVariant = async (req, res, next) => {
  try {
    const data = await vehicleService.updateVariant(
      req.params.vehicleId,
      req.params.variantId,
      req.body
    );
    if (!data) return res.status(404).json({ success: false, message: 'Vehicle/Variant not found' });
    res.json({ success: true, message: 'Variant updated', data });
  } catch (err) {
    next(err);
  }
};

const deleteVariant = async (req, res, next) => {
  try {
    const data = await vehicleService.deleteVariant(req.params.vehicleId, req.params.variantId);
    if (!data) return res.status(404).json({ success: false, message: 'Vehicle/Variant not found' });
    res.json({ success: true, message: 'Variant deleted', data });
  } catch (err) {
    next(err);
  }
};

const getAlternativeVariants = async (req, res) => {
  try {
    const { variantId } = req.params;
    const { delta = 0.15, limit = 8 } = req.query;  // default 15% price range, limit 8

    const alternatives = await vehicleService.getAlternativeVariants(
      variantId,
      parseFloat(delta),
      parseInt(limit)
    );

    if (!alternatives.length) {
      return res.status(404).json({ message: "No alternative variants found" });
    }

    res.status(200).json(alternatives);
  } catch (error) {
    console.error("Error fetching alternative variants:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const getBestPriceForVariant = async (req, res) => {
  try {
    const { variantId } = req.params;
    const { city } = req.query; // Optional city filter

    const bestPrice = await vehicleService.getBestPriceForVariant(variantId, city);

    if (!bestPrice) {
      return res.status(404).json({ message: 'No best price found for this variant' });
    }

    res.status(200).json(bestPrice);
  } catch (error) {
    console.error('Error fetching best on-road price:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const bulkAddVariants = async (req, res, next) => {
  try {
    const data = await vehicleService.bulkAddVariants(req.params.vehicleId, req.body.variants || []);
    res.status(201).json({ success: true, message: 'Variants added', data });
  } catch (err) {
    next(err);
  }
};

const bulkUpdateVariants = async (req, res, next) => {
  try {
    const data = await vehicleService.bulkUpdateVariants(
      req.params.vehicleId,
      req.body.variants || []
    );
    res.json({ success: true, message: 'Variants updated', data });
  } catch (err) {
    next(err);
  }
};

/* -------------------------------------------------------------------------- */
/* Prices / Best price                                                        */
/* -------------------------------------------------------------------------- */

const recalcVehiclePriceRange = async (req, res, next) => {
  try {
    const data = await vehicleService.recalcVehiclePriceRange(req.params.vehicleId);
    res.json({ success: true, message: 'Price range recalculated', data });
  } catch (err) {
    next(err);
  }
};

const getCityPricesForVariant = async (req, res, next) => {
  try {
    const data = await vehicleService.getCityPrices(req.params.variantId, req.query.city);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const addOrUpdateCityPrice = async (req, res, next) => {
  try {
    const data = await vehicleService.setCityPriceForVariant(req.params.variantId, req.body);
    res.status(201).json({ success: true, message: 'City price upserted', data });
  } catch (err) {
    next(err);
  }
};

const getCheapestCityPriceForVariant = async (req, res, next) => {
  try {
    const data = await vehicleService.getCheapestCityPriceForVariant(
      req.params.variantId,
      req.query.city
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getBestOnRoadPriceForVariant = async (req, res, next) => {
  try {
    const data = await vehicleService.getBestOnRoadPriceForVariant(
      req.params.variantId,
      req.query.city
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};



/* -------------------------------------------------------------------------- */
/* Offers                                                                     */
/* -------------------------------------------------------------------------- */

const getAllOffersForVariant = async (req, res, next) => {
  try {
    const data = await vehicleService.getAllOffersForVariant(req.params.variantId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

/* -------------------------------------------------------------------------- */
/* Reviews / Ratings                                                          */
/* -------------------------------------------------------------------------- */

const getVariantReviews = async (req, res, next) => {
  try {
    const data = await vehicleService.getVariantReviews(req.params.variantId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getVariantRatingAggregate = async (req, res, next) => {
  try {
    const data = await vehicleService.getVariantRatingAggregate(req.params.variantId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const updateVariantRatingAggregate = async (req, res, next) => {
  try {
    const data = await vehicleService.updateVariantRatingAggregate(req.params.variantId);
    res.json({ success: true, message: 'Variant rating aggregate updated', data });
  } catch (err) {
    next(err);
  }
};

const getVehicleReviews = async (req, res, next) => {
  try {
    const data = await vehicleService.getVehicleReviews(req.params.vehicleId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getVehicleRatingAggregate = async (req, res, next) => {
  try {
    const data = await vehicleService.getVehicleRatingAggregate(req.params.vehicleId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const updateVehicleRatingAggregate = async (req, res, next) => {
  try {
    const data = await vehicleService.updateVehicleRatingAggregate(req.params.vehicleId);
    res.json({ success: true, message: 'Vehicle rating aggregate updated', data });
  } catch (err) {
    next(err);
  }
};

/* -------------------------------------------------------------------------- */
/* Popularity                                                                 */
/* -------------------------------------------------------------------------- */

const incrementVariantPopularity = async (req, res, next) => {
  try {
    const { field = 'views', inc = 1 } = req.body;
    const data = await vehicleService.incrementVariantPopularity(
      req.params.vehicleId,
      req.params.variantId,
      field,
      inc
    );
    res.json({ success: true, message: 'Variant popularity updated', data });
  } catch (err) {
    next(err);
  }
};

const incrementVehiclePopularity = async (req, res, next) => {
  try {
    const { field = 'views', inc = 1 } = req.body;
    const data = await vehicleService.incrementVehiclePopularity(
      req.params.vehicleId,
      field,
      inc
    );
    res.json({ success: true, message: 'Vehicle popularity updated', data });
  } catch (err) {
    next(err);
  }
};

const getPopularVariants = async (req, res, next) => {
  try {
    const limit = num(req.query.limit, 10);
    const data = await vehicleService.getPopularVariants(limit);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

/* -------------------------------------------------------------------------- */
/* Full Detail                                                                */
/* -------------------------------------------------------------------------- */

const getVehicleFullDetail = async (req, res, next) => {
  try {
    const { city } = req.query;
    const data = await vehicleService.getVehicleFullDetail(req.params.vehicleId, { city });
    if (!data) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

/* -------------------------------------------------------------------------- */
/* Search / Filter / Facets / Compare                                         */
/* -------------------------------------------------------------------------- */

const searchVariants = async (req, res, next) => {
  try {
    const { page, limit } = pag(req.query);
    const { sortBy, sortOrder } = req.query;
    const data = await vehicleService.searchVariants(req.query.keyword, {
      page,
      limit,
      sortBy,
      sortOrder,
    });
    res.json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
};

const filterVariants = async (req, res, next) => {
  try {
    const { page, limit } = pag(req.query);
    const filters = {
      brandId: req.query.brandId,
      bodyType: req.query.bodyType,
      fuelTypes: arr(req.query.fuelTypes),
      transmissions: arr(req.query.transmissions),
      seatingCapacity: req.query.seatingCapacity,
      priceMin: req.query.priceMin,
      priceMax: req.query.priceMax,
      availabilityStatus: req.query.availabilityStatus,
      isElectric: req.query.isElectric,
    };
    const options = {
      page,
      limit,
      sortBy: req.query.sortBy,
      sortOrder: req.query.sortOrder,
    };

    const data = await vehicleService.filterVariants(filters, options);
    res.json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
};

const getVariantFacets = async (req, res, next) => {
  try {
    const filters = {
      brandId: req.query.brandId,
      bodyType: req.query.bodyType,
      fuelTypes: arr(req.query.fuelTypes),
      transmissions: arr(req.query.transmissions),
      seatingCapacity: req.query.seatingCapacity,
      priceMin: req.query.priceMin,
      priceMax: req.query.priceMax,
      availabilityStatus: req.query.availabilityStatus,
      isElectric: req.query.isElectric,
    };
    const data = await vehicleService.getVariantFacets(filters);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const compareVehicles = async (req, res, next) => {
  try {
    const { vehicleIds } = req.body;
    const data = await vehicleService.compareVehicles(vehicleIds || []);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const compareVariants = async (req, res, next) => {
  try {
    const { variantIds } = req.body;
    const data = await vehicleService.compareVariants(variantIds || []);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

/* -------------------------------------------------------------------------- */
/* Similar & Alternatives                                                     */
/* -------------------------------------------------------------------------- */

const getSimilarVariants = async (req, res, next) => {
  try {
    const limit = num(req.query.limit, 10);
    const data = await vehicleService.getSimilarVariants(
      req.params.vehicleId,
      req.params.variantId,
      limit
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getAlternativeVariantsByPrice = async (req, res, next) => {
  try {
    const limit = num(req.query.limit, 10);
    const delta = num(req.query.delta, 0.15);
    const data = await vehicleService.getAlternativeVariantsByPrice(
      req.params.variantId,
      delta,
      limit
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

/* -------------------------------------------------------------------------- */
/* Leads / Analytics                                                          */
/* -------------------------------------------------------------------------- */

const getLeadsForVehicle = async (req, res, next) => {
  try {
    const data = await vehicleService.getLeadsForVehicle(req.params.vehicleId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getVehicleAnalytics = async (req, res, next) => {
  try {
    const data = await vehicleService.getVehicleAnalytics(req.params.vehicleId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

/* -------------------------------------------------------------------------- */
/* Export                                                                     */
/* -------------------------------------------------------------------------- */

export const vehicleController = {
  // Vehicle CRUD
  createVehicle,
  getAllVehicles,
  getVehicleById,
  getVehicleBySlug,
  updateVehicle,
  deleteVehicle,
  getVehiclesByBrandId,
  getAlternativeVariants,
  getBestPriceForVariant,

  // Variants
  addVariant,
  updateVariant,
  deleteVariant,
  
  bulkAddVariants,
  bulkUpdateVariants,

  // Prices
  recalcVehiclePriceRange,
  getCityPricesForVariant,
  addOrUpdateCityPrice,
  getCheapestCityPriceForVariant,
  getBestOnRoadPriceForVariant,

  // Offers
  getAllOffersForVariant,

  // Reviews & Ratings
  getVariantReviews,
  getVariantRatingAggregate,
  updateVariantRatingAggregate,
  getVehicleReviews,
  getVehicleRatingAggregate,
  updateVehicleRatingAggregate,

  // Popularity
  incrementVariantPopularity,
  incrementVehiclePopularity,
  getPopularVariants,

  // Full detail
  getVehicleFullDetail,

  // Search / Filter / Facets / Compare
  searchVariants,
  filterVariants,
  getVariantFacets,
  compareVehicles,
  compareVariants,

  // Similar / Alternatives
  getSimilarVariants,
  getAlternativeVariantsByPrice,

  // Leads / Analytics
  getLeadsForVehicle,
  getVehicleAnalytics,
};

export default vehicleController;
