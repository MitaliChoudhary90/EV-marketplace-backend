import  services  from '../services/index.js';
import { vehicleService } from '../services/vehicle.service.js';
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
    const data = await services.vehicle.createVehicle(req.body);
    res.status(201).json({ success: true, message: 'Vehicle created', data });
  } catch (err) {
    next(err);
  }
};

const getAllVehicles = async (req, res, next) => {
  try {
    const { page, limit } = pag(req.query);
    const sortBy = req.query.sortBy || 'insert_date';
    const sortOrder = [1, -1].includes(parseInt(req.query.sortOrder)) ? parseInt(req.query.sortOrder) : -1;
    const select = req.query.select?.split(',').join(' ') || '';
    const search = req.query.search || '';

    // Filters
    const filters = {};

    if (req.query.brandId) filters.brandId = req.query.brandId;
    if (req.query.fuelType) filters.fuelTypes = req.query.fuelType;       // ✅ correct key
    if (req.query.bodyType) filters.bodyType = req.query.bodyType;        // ✅ correct key
    if (req.query.city) filters.availableInStates = req.query.city;

    const { vehicles, total } = await services.vehicle.getAllVehicles(
      filters,
      { page, limit, sortBy, sortOrder, select, search, city: req.query.city }
    );

    res.status(200).json({
      success: true,
      message: 'Vehicles fetched successfully',
      result: {
        data: vehicles,
        total,
        page,
        limit,
      },
    });
  } catch (err) {
    next(err);
  }
};

  
  
  

const getVehicleById = async (req, res, next) => {
  try {
    const data = await services.vehicle.getVehicleById(req.params.vehicleId);
    if (!data) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getVehicleBySlug = async (req, res, next) => {
  try {
    const data = await services.vehicle.getVehicleBySlug(req.params.slug);
    if (!data) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const updateVehicle = async (req, res, next) => {
  try {
    const data = await services.vehicle.updateVehicle(req.params.vehicleId, req.body);
    if (!data) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    res.json({ success: true, message: 'Vehicle updated', data });
  } catch (err) {
    next(err);
  }
};

const deleteVehicle = async (req, res, next) => {
  try {
    const data = await services.vehicle.deleteVehicle(req.params.vehicleId);
    if (!data) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    res.json({ success: true, message: 'Vehicle deleted' });
  } catch (err) {
    next(err);
  }
};

const getVehiclesByBrandId = async (req, res, next) => {
  try {
    const { page, limit } = pag(req.query);
    const data = await services.vehicle.getVehiclesByBrandId(req.params.brandId, { page, limit });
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
    const data = await services.vehicle.addVariant(req.params.vehicleId, req.body);
    res.status(201).json({ success: true, message: 'Variant added', data });
  } catch (err) {
    next(err);
  }
};

const updateVariant = async (req, res, next) => {
  try {
    const data = await services.vehicle.updateVariant(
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
    const data = await services.vehicle.deleteVariant(req.params.vehicleId, req.params.variantId);
    if (!data) return res.status(404).json({ success: false, message: 'Vehicle/Variant not found' });
    res.json({ success: true, message: 'Variant deleted', data });
  } catch (err) {
    next(err);
  }
};

const bulkAddVariants = async (req, res, next) => {
  try {
    const data = await services.vehicle.bulkAddVariants(req.params.vehicleId, req.body.variants || []);
    res.status(201).json({ success: true, message: 'Variants added', data });
  } catch (err) {
    next(err);
  }
};

const bulkUpdateVariants = async (req, res, next) => {
  try {
    const data = await services.vehicle.bulkUpdateVariants(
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
    const data = await services.vehicle.recalcVehiclePriceRange(req.params.vehicleId);
    res.json({ success: true, message: 'Price range recalculated', data });
  } catch (err) {
    next(err);
  }
};

const getCityPricesForVariant = async (req, res, next) => {
  try {
    const data = await services.vehicle.getCityPrices(req.params.variantId, req.query.city);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const addOrUpdateCityPrice = async (req, res, next) => {
  try {
    const data = await services.vehicle.getCityPriceForVariant(req.params.variantId, req.body);
    res.status(201).json({ success: true, message: 'City price upserted', data });
  } catch (err) {
    next(err);
  }
};

const getCheapestCityPriceForVariant = async (req, res, next) => {
  try {
    const data = await services.vehicle.getCheapestCityPriceForVariant(
      req.params.variantId,
      req.query.city
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getBestPriceForVariant = async (req, res, next) => {
  try {
    const { variantId } = req.params;
    const { city } = req.query;
    const data = await services.vehicle.getBestPriceForVariant(variantId, city);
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
    const data = await services.vehicle.getAllOffersForVariant(req.params.variantId);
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
    const data = await services.vehicle.getVariantReviews(req.params.variantId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getVariantRatingAggregate = async (req, res, next) => {
  try {
    const data = await services.vehicle.getVariantRatingAggregate(req.params.variantId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const updateVariantRatingAggregate = async (req, res, next) => {
  try {
    const data = await services.vehicle.updateVariantRatingAggregate(req.params.variantId);
    res.json({ success: true, message: 'Variant rating aggregate updated', data });
  } catch (err) {
    next(err);
  }
};

const getVehicleReviews = async (req, res, next) => {
  try {
    const data = await services.vehicle.getVehicleReviews(req.params.vehicleId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getVehicleRatingAggregate = async (req, res, next) => {
  try {
    const data = await services.vehicle.getVehicleRatingAggregate(req.params.vehicleId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const updateVehicleRatingAggregate = async (req, res, next) => {
  try {
    const data = await services.vehicle.updateVehicleRatingAggregate(req.params.vehicleId);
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
    const data = await services.vehicle.incrementVariantPopularity(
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
    const data = await services.vehicle.incrementVehiclePopularity(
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
    const data = await services.vehicle.getPopularVariants(limit);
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
    const data = await services.vehicle.getVehicleFullDetail(req.params.vehicleId, { city });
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
    const data = await services.vehicle.searchVariants(req.query.keyword, {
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

    const data = await services.vehicle.filterVariants(filters, options);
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
    const data = await services.vehicle.getVariantFacets(filters);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const compareVehicles = async (req, res, next) => {
  try {
    const { vehicleIds } = req.body;
    const data = await services.vehicle.compareVehicles(vehicleIds || []);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const compareVariants = async (req, res, next) => {
  try {
    const { variantIds } = req.body;
    const data = await services.vehicle.compareVariants(variantIds || []);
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
    const data = await services.vehicle.getSimilarVariants(
      req.params.vehicleId,
      req.params.variantId,
      limit
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getAlternativeVariants = async (req, res) => {
  try {
    const { variantId } = req.params;
    const delta = parseFloat(req.query.delta) || 0.15;
    const limit = parseInt(req.query.limit) || 10;

    if (!variantId) {
      return res.status(400).json({
        success: false,
        message: 'Variant ID is required',
      });
    }

    const alternatives = await vehicleService.getAlternativeVariants(
      variantId,
      delta,
      limit
    );

    res.status(200).json({
      success: true,
      message: 'Alternative variants found',
      data: alternatives,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message || 'Something went wrong',
    });
  }
};



/* -------------------------------------------------------------------------- */
/* Leads / Analytics                                                          */
/* -------------------------------------------------------------------------- */

const getLeadsForVehicle = async (req, res, next) => {
  try {
    const data = await services.vehicle.getLeadsForVehicle(req.params.vehicleId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getVehicleAnalytics = async (req, res, next) => {
  try {
    const data = await services.vehicle.getVehicleAnalytics(req.params.vehicleId);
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
  getBestPriceForVariant,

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
  getAlternativeVariants,

  // Leads / Analytics
  getLeadsForVehicle,
  getVehicleAnalytics,
};