// src/services/variant.service.js
import mongoose from 'mongoose';
const { ObjectId } = mongoose.Types;

import {
  variant as Variant,
  vehicle as Vehicle,
  brand as Brand,
  cityPrice as CityPrice,
  inventory as Inventory,
  offer as Offer,
  lead as Lead,
  analytics as Analytics,
  review as Review,
  dealer as Dealer,
} from '../models/index.js';

/* -----------------------------------------------------------------------------
// Utils
----------------------------------------------------------------------------- */

const toArray = (v) => {
  if (!v) return [];
  if (Array.isArray(v)) return v.filter(Boolean);
  return String(v)
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
};

const safeNumber = (v) => (v == null ? undefined : Number(v));

const slugify = (str = '') =>
  str
    .toString()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 120);

/* -----------------------------------------------------------------------------
// Vehicle price range recalculation
----------------------------------------------------------------------------- */
const recalcVehiclePriceRange = async (vehicleId) => {

   if (!vehicleId || !ObjectId.isValid(vehicleId)) {
    // silently skip or throw — I’d skip to avoid killing the request
    return null;
  }

  const agg = await Variant.aggregate([
    { $match: { vehicleId: new ObjectId(vehicleId) } },
    {
      $group: {
        _id: '$vehicleId',
        minPrice: { $min: '$exShowroomPrice' },
        maxPrice: { $max: '$exShowroomPrice' },
      },
    },
  ]);

  const min = agg?.[0]?.minPrice ?? null;
  const max = agg?.[0]?.maxPrice ?? null;

  await Vehicle.findByIdAndUpdate(vehicleId, {
    $set: { exShowroomMin: min, exShowroomMax: max, update_date: Date.now() },
  });

  return { min, max };
};

/* -----------------------------------------------------------------------------
// SEO helpers
----------------------------------------------------------------------------- */
const ensureUniqueVariantSlug = async (variantId, name, vehicleId) => {
  const base = slugify(name);
  let slug = base;
  let i = 1;

  while (true) {
    const exists = await Variant.findOne({
      'seo.slug': slug,
      ...(variantId ? { _id: { $ne: new ObjectId(variantId) } } : {}),
      ...(vehicleId ? { vehicleId: new ObjectId(vehicleId) } : {}),
    })
      .select('_id')
      .lean();

    if (!exists) return slug;
    i += 1;
    slug = `${base}-${i}`;
  }
};

/* -----------------------------------------------------------------------------
// CRUD
----------------------------------------------------------------------------- */
const createVariant = async (data) => {
  // Denormalize brandId if you store it on variant
  if (!data.brandId && data.vehicleId) {
    const v = await Vehicle.findById(data.vehicleId, 'brandId').lean();
    if (v?.brandId) data.brandId = v.brandId;
  }

  // SEO slug
  if (!data.seo?.slug && data.name) {
    const slug = await ensureUniqueVariantSlug(null, data.name, data.vehicleId);
    data.seo = { ...(data.seo || {}), slug };
  }

  const variant = await Variant.create(data);
  await recalcVehiclePriceRange(variant.vehicleId);
  return variant.populate('vehicleId');
};

const getAllVariants = async (query = {}, options = {}) => {
  const {
    page = 1,
    limit = 10,
    sortBy = 'insert_date',
    sortOrder = -1,
    select,
  } = options;

  const skip = (page - 1) * limit;

  const [variants, total] = await Promise.all([
    Variant.find(query)
      .select(select || '')
      .populate('vehicleId')
      .sort({ [sortBy]: Number(sortOrder) })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    Variant.countDocuments(query),
  ]);

  return {
    total,
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(total / limit),
    variants,
  };
};

const getVariantById = async (id) => {
  return Variant.findById(id)
    .populate('vehicleId')
    .populate('offers')
    .populate('cityPrices')
    .populate('inventories')
    .lean();
};

const getVariantBySlug = async (slug) => {
  return Variant.findOne({ 'seo.slug': slug })
    .populate('vehicleId')
    .lean();
};

const updateVariant = async (id, updateData) => {

  // Never allow updating vehicleId via this route (optional but recommended)
  if ('vehicleId' in updateData) {
    delete updateData.vehicleId;
  }

  // SEO slug regeneration on name change
  if (updateData?.name) {
    const variant = await Variant.findById(id, 'vehicleId').lean();
    if (variant) {
      const slug = await ensureUniqueVariantSlug(id, updateData.name, variant.vehicleId);
      updateData.seo = { ...(updateData.seo || {}), slug };
    }
  }

  const updated = await Variant.findByIdAndUpdate(id, updateData, { new: true })
    .populate('vehicleId')
    .lean();

  if (updated?.vehicleId && ObjectId.isValid(updated.vehicleId)) {
    await recalcVehiclePriceRange(updated.vehicleId);
  }
  return updated;
};

const deleteVariant = async (id) => {
  const variant = await Variant.findById(id).lean();
  if (!variant) return null;

  // Clean-ups
  await CityPrice.deleteMany({ variantId: id });
  await Inventory.deleteMany({ variantId: id });
  await Offer.updateMany(
    { applicable_variants: id },
    { $pull: { applicable_variants: id } }
  );

  await Variant.findByIdAndDelete(id);
  await recalcVehiclePriceRange(variant.vehicleId);

  return variant;
};

/* -----------------------------------------------------------------------------
// Bulk
----------------------------------------------------------------------------- */
const bulkCreateVariants = async (variants = []) => {
  if (!variants.length) return [];

  const ops = [];
  for (const v of variants) {
    // auto brandId
    if (!v.brandId && v.vehicleId) {
      const veh = await Vehicle.findById(v.vehicleId, 'brandId').lean();
      if (veh?.brandId) v.brandId = veh.brandId;
    }
    // slug
    const slug = await ensureUniqueVariantSlug(null, v.name, v.vehicleId);
    v.seo = { ...(v.seo || {}), slug };
    ops.push(v);
  }

  const inserted = await Variant.insertMany(ops);

  // recalc for all affected vehicles
  const vehicleIds = [...new Set(inserted.map((v) => v.vehicleId.toString()))];
  await Promise.all(vehicleIds.map((vid) => recalcVehiclePriceRange(vid)));

  return inserted;
};

const bulkUpdateVariants = async (variants = []) => {
  const results = [];
  const affectedVehicles = new Set();

  for (const v of variants) {
    const { _id, ...payload } = v;
    if (!_id) continue;

    // if name changed -> regen slug
    if (payload.name) {
      const existing = await Variant.findById(_id, 'vehicleId').lean();
      if (existing) {
        const slug = await ensureUniqueVariantSlug(_id, payload.name, existing.vehicleId);
        payload.seo = { ...(payload.seo || {}), slug };
      }
    }

    const updated = await Variant.findByIdAndUpdate(_id, payload, { new: true }).lean();
    if (updated) {
      results.push(updated);
      affectedVehicles.add(updated.vehicleId.toString());
    }
  }

  await Promise.all([...affectedVehicles].map((vid) => recalcVehiclePriceRange(vid)));

  return results;
};

/* -----------------------------------------------------------------------------
// City Prices
----------------------------------------------------------------------------- */
const getCityPrices = async (variantId, city = null) => {
  const query = { variantId: new ObjectId(variantId) };
  if (city) query.city = city;
  return CityPrice.find(query).lean();
};

const setCityPriceForVariant = async (variantId, payload) => {
  const { city, price, onRoadPrice, breakdown } = payload;
  return CityPrice.findOneAndUpdate(
    { variantId: new ObjectId(variantId), city },
    {
      $set: {
        price,
        onRoadPrice,
        breakdown: breakdown || {},
        update_date: Date.now(),
      },
      $setOnInsert: {
        variantId: new ObjectId(variantId),
        insert_date: Date.now(),
      },
    },
    { new: true, upsert: true }
  ).lean();
};

const getCheapestCityPriceForVariant = async (variantId, city = null) => {
  const prices = await getCityPrices(variantId, city);
  if (!prices.length) return null;
  const getNum = (p) => p.onRoadPrice ?? p.price ?? Number.MAX_SAFE_INTEGER;
  return prices.sort((a, b) => getNum(a) - getNum(b))[0];
};

/* -----------------------------------------------------------------------------
// Offers
----------------------------------------------------------------------------- */
const getOffersForVariant = async (variantId) => {
  return Offer.find({ applicable_variants: new ObjectId(variantId) }).lean();
};

/**
 * Merge variant-level + vehicle-level + brand-level offers (deduped)
 */
const getAllOffersForVariant = async (variantId) => {
  const variant = await Variant.findById(variantId, 'vehicleId brandId').lean();
  if (!variant) return [];

  const offers = await Offer.find({
    $or: [
      { applicable_variants: new ObjectId(variantId) },
      { applicable_vehicles: new ObjectId(variant.vehicleId) },
      { brand: variant.brandId },
    ],
  }).lean();

  const map = new Map();
  offers.forEach((o) => map.set(o._id.toString(), o));
  return Array.from(map.values());
};

/* -----------------------------------------------------------------------------
// Inventory / Dealers
----------------------------------------------------------------------------- */
const getInventoriesForVariant = async (variantId, city = null) => {
  const match = { variantId: new ObjectId(variantId), stock: { $gt: 0 } };
  if (city) match.city = city;

  return Inventory.aggregate([
    { $match: match },
    {
      $lookup: {
        from: 'dealers',
        localField: 'dealerId',
        foreignField: '_id',
        as: 'dealer',
      },
    },
    { $unwind: '$dealer' },
    {
      $project: {
        _id: 1,
        variantId: 1,
        vehicleId: 1,
        dealerId: 1,
        stock: 1,
        city: 1,
        price: 1,
        'dealer.dealerName': 1,
        'dealer.contactInfo': 1,
        'dealer.status': 1,
      },
    },
  ]);
};

/**
 * Resolve best actionable on-road price:
 * - Prefer city price if available (min)
 * - Compare with dealer inventory price if provided
 */
const getBestOnRoadPriceForVariant = async (variantId, city = null) => {
  const [cityPrices, inventories] = await Promise.all([
    getCityPrices(variantId, city),
    getInventoriesForVariant(variantId, city),
  ]);

  let best = null;

  const consider = (price, source) => {
    if (price == null) return;
    if (!best || price < best.price) best = { price, source };
  };

  cityPrices.forEach((cp) => consider(cp.onRoadPrice ?? cp.price, { type: 'cityPrice', doc: cp }));
  inventories.forEach((inv) => consider(inv.price, { type: 'inventory', doc: inv }));

  return best;
};

/* -----------------------------------------------------------------------------
// Leads / Analytics / Popularity
----------------------------------------------------------------------------- */
const getLeadsForVariant = async (variantId) => {
  return Lead.find({ variantId }).populate('dealerId userId').lean();
};

const getVariantAnalytics = async (variantId) => {
  return Analytics.findOne({ variantId }).lean();
};

const incrementVariantPopularity = async (variantId, field = 'views', inc = 1) => {
  const allowed = ['views', 'leads', 'shortlists'];
  if (!allowed.includes(field)) field = 'views';

  return Variant.findByIdAndUpdate(
    variantId,
    { $inc: { [`popularity.${field}`]: inc }, update_date: Date.now() },
    { new: true }
  ).lean();
};

/* -----------------------------------------------------------------------------
// Reviews & Ratings
----------------------------------------------------------------------------- */
const getVariantReviews = async (variantId) => {
  if (!Review) return [];
  return Review.find({ variantId }).lean();
};

const getVariantRatingAggregate = async (variantId) => {
  if (!Review) return { avg: 0, count: 0 };

  const agg = await Review.aggregate([
    { $match: { variantId: new ObjectId(variantId) } },
    { $group: { _id: '$variantId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  return agg[0] || { avg: 0, count: 0 };
};

const updateVariantRatingAggregate = async (variantId) => {
  const { avg, count } = await getVariantRatingAggregate(variantId);
  await Variant.findByIdAndUpdate(variantId, {
    $set: {
      'ratings.userRatingAvg': avg || 0,
      'ratings.totalUserReviews': count || 0,
      update_date: Date.now(),
    },
  });
  return { avg, count };
};

/* -----------------------------------------------------------------------------
// Search / Filter / Compare
----------------------------------------------------------------------------- */
const searchVariants = async (keyword, options = {}) => {
  const { page = 1, limit = 10, sortBy = 'insert_date', sortOrder = -1 } = options;
  const kw = keyword?.trim();
  if (!kw) return { total: 0, page: 1, limit, totalPages: 0, variants: [] };

  const query = {
    $or: [
      { name: { $regex: kw, $options: 'i' } },
      { tags: { $regex: kw, $options: 'i' } },
      { fuelType: { $regex: kw, $options: 'i' } },
    ],
  };

  const skip = (page - 1) * limit;

  const [variants, total] = await Promise.all([
    Variant.find(query)
      .populate('vehicleId')
      .sort({ [sortBy]: Number(sortOrder) })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    Variant.countDocuments(query),
  ]);

  return {
    total,
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(total / limit),
    variants,
  };
};

const filterVariants = async (filters = {}, options = {}) => {
  const {
    vehicleId,
    brandId,
    fuelTypes,
    transmissions,
    seatingCapacity,
    priceMin,
    priceMax,
    availabilityStatus,
  } = filters;

  const {
    page = 1,
    limit = 10,
    sortBy = 'exShowroomPrice',
    sortOrder = 1,
  } = options;

  const query = {};

  if (vehicleId) query.vehicleId = new ObjectId(vehicleId);
  if (brandId) query.brandId = new ObjectId(brandId);
  if (availabilityStatus) query.availabilityStatus = availabilityStatus;
  if (seatingCapacity) query.seatingCapacity = Number(seatingCapacity);

  const fuels = toArray(fuelTypes);
  if (fuels.length) query.fuelType = { $in: fuels };

  const trans = toArray(transmissions);
  if (trans.length) query.transmission = { $in: trans };

  const min = safeNumber(priceMin);
  const max = safeNumber(priceMax);
  if (min != null || max != null) {
    query.exShowroomPrice = {};
    if (min != null) query.exShowroomPrice.$gte = min;
    if (max != null) query.exShowroomPrice.$lte = max;
  }

  const skip = (page - 1) * limit;

  const [variants, total] = await Promise.all([
    Variant.find(query)
      .populate('vehicleId')
      .sort({ [sortBy]: Number(sortOrder) })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    Variant.countDocuments(query),
  ]);

  return {
    total,
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(total / limit),
    variants,
  };
};

const compareVariants = async (variantIds = []) => {

  // Filter only valid ObjectIds
  const validIds = variantIds.filter((id) => ObjectId.isValid(id));

  if (!validIds.length) return [];

  const objectIds = variantIds.map((id) => new ObjectId(id));
  return Variant.aggregate([
    { $match: { _id: { $in: objectIds } } },
    {
      $lookup: {
        from: 'vehicles',
        localField: 'vehicleId',
        foreignField: '_id',
        as: 'vehicle',
      },
    },
    { $unwind: '$vehicle' },
    {
      $lookup: {
        from: 'offers',
        localField: '_id',
        foreignField: 'applicable_variants',
        as: 'offers',
      },
    },
    {
      $lookup: {
        from: 'cityprices',
        localField: '_id',
        foreignField: 'variantId',
        as: 'cityPrices',
      },
    },
  ]);
};

/* -----------------------------------------------------------------------------
// Facets (for filter sidebars)
----------------------------------------------------------------------------- */
const getVariantFacets = async (filters = {}) => {
  const {
    vehicleId,
    brandId,
    fuelTypes,
    transmissions,
    seatingCapacity,
    priceMin,
    priceMax,
    availabilityStatus,
  } = filters;

  const query = {};

  if (vehicleId) query.vehicleId = new ObjectId(vehicleId);
  if (brandId) query.brandId = new ObjectId(brandId);
  if (availabilityStatus) query.availabilityStatus = availabilityStatus;
  if (seatingCapacity) query.seatingCapacity = Number(seatingCapacity);

  const fuels = toArray(fuelTypes);
  if (fuels.length) query.fuelType = { $in: fuels };

  const trans = toArray(transmissions);
  if (trans.length) query.transmission = { $in: trans };

  const min = safeNumber(priceMin);
  const max = safeNumber(priceMax);
  if (min != null || max != null) {
    query.exShowroomPrice = {};
    if (min != null) query.exShowroomPrice.$gte = min;
    if (max != null) query.exShowroomPrice.$lte = max;
  }

  const PRICE_BUCKETS = [0, 500000, 1000000, 2000000, 4000000, 10000000]; // INR

  const res = await Variant.aggregate([
    { $match: query },
    {
      $facet: {
        fuelType: [
          { $group: { _id: '$fuelType', count: { $sum: 1 } } },
          { $project: { _id: 0, fuelType: '$_id', count: 1 } },
        ],
        transmission: [
          { $group: { _id: '$transmission', count: { $sum: 1 } } },
          { $project: { _id: 0, transmission: '$_id', count: 1 } },
        ],
        seatingCapacity: [
          { $group: { _id: '$seatingCapacity', count: { $sum: 1 } } },
          { $project: { _id: 0, seatingCapacity: '$_id', count: 1 } },
        ],
        availability: [
          { $group: { _id: '$availabilityStatus', count: { $sum: 1 } } },
          { $project: { _id: 0, availabilityStatus: '$_id', count: 1 } },
        ],
        priceBuckets: [
          {
            $bucket: {
              groupBy: '$exShowroomPrice',
              boundaries: PRICE_BUCKETS,
              default: 'others',
              output: { count: { $sum: 1 } },
            },
          },
        ],
      },
    },
  ]);

  return res[0] || {
    fuelType: [],
    transmission: [],
    seatingCapacity: [],
    availability: [],
    priceBuckets: [],
  };
};

/* -----------------------------------------------------------------------------
// Full Detail (CarDekho-like single payload)
----------------------------------------------------------------------------- */
const getVariantFullDetail = async (variantId, options = {}) => {
  const { city } = options;

  const variant = await Variant.findById(variantId)
    .populate('vehicleId')
    .lean();

  if (!variant) return null;

  const [
    cityPrices,
    bestPrice,
    inventories,
    offers,
    reviews,
    ratingAgg,
    analytics,
    similar,
    alternatives,
  ] = await Promise.all([
    getCityPrices(variantId, city),
    getBestOnRoadPriceForVariant(variantId, city),
    getInventoriesForVariant(variantId, city),
    getAllOffersForVariant(variantId),
    getVariantReviews(variantId),
    getVariantRatingAggregate(variantId),
    getVariantAnalytics(variantId),
    getSimilarVariants(variantId, 8),
    getAlternativeVariantsByPrice(variantId, 0.15, 8),
  ]);

  return {
    variant,
    vehicle: variant.vehicleId,
    prices: { cityPrices, bestPrice },
    inventories,
    offers,
    reviews,
    ratings: ratingAgg,
    analytics,
    similarVariants: similar,
    alternativeVariants: alternatives,
  };
};

/* -----------------------------------------------------------------------------
// Similar / Alternatives
----------------------------------------------------------------------------- */
const getSimilarVariants = async (variantId, limit = 10) => {
  const variant = await Variant.findById(
    variantId,
    'vehicleId fuelType transmission exShowroomPrice'
  ).lean();
  if (!variant) return [];

  return Variant.find({
    vehicleId: variant.vehicleId,
    _id: { $ne: new ObjectId(variantId) },
  })
    .sort({
      fuelType: { $ne: variant.fuelType },
      transmission: { $ne: variant.transmission },
      exShowroomPrice: 1,
    })
    .limit(limit)
    .lean();
};

const getAlternativeVariantsByPrice = async (variantId, delta = 0.15, limit = 10) => {
  const variant = await Variant.findById(variantId, 'brandId vehicleId exShowroomPrice').lean();
  if (!variant) return [];

  const vehicle = await Vehicle.findById(variant.vehicleId, 'bodyType brandId').lean();

  const min = variant.exShowroomPrice * (1 - delta);
  const max = variant.exShowroomPrice * (1 + delta);

  const query = {
    _id: { $ne: new ObjectId(variantId) },
    exShowroomPrice: { $gte: min, $lte: max },
  };

  if (vehicle?.bodyType) {
    const vehicles = await Vehicle.find({ bodyType: vehicle.bodyType }, '_id').lean();
    const vIds = vehicles.map((v) => v._id);
    query.vehicleId = { $in: vIds };
  } else if (variant.brandId) {
    query.brandId = variant.brandId;
  }

  return Variant.find(query)
    .sort({ exShowroomPrice: 1 })
    .limit(limit)
    .lean();
};

/* -----------------------------------------------------------------------------
// Media & Popular
----------------------------------------------------------------------------- */
const getVariantMedia = async (variantId) => {
  const variant = await Variant.findById(variantId, 'media vehicleId').lean();
  if (!variant) return null;

  const vehicle = await Vehicle.findById(variant.vehicleId, 'media').lean();

  return {
    variantMedia: variant.media || { images: [], videos: [], brochureUrls: [] },
    vehicleMedia: vehicle?.media || { images: [], videos: [], brochureUrls: [] },
  };
};

const getPopularVariants = async (limit = 10) => {
  return Variant.find({})
    .sort({ 'popularity.views': -1 })
    .limit(limit)
    .lean();
};

/* -----------------------------------------------------------------------------
// Export (canonical + aliases used by controller/routes)
----------------------------------------------------------------------------- */

export const variantService = {
  // CRUD
  createVariant,
  getAllVariants,
  getVariantById,
  getVariantBySlug,
  updateVariant,
  deleteVariant,

  // Bulk
  bulkCreateVariants,
  bulkUpdateVariants,

  // Prices (canonical)
  recalcVehiclePriceRange,
  getCityPrices,
  setCityPriceForVariant,
  getCheapestCityPriceForVariant,
  getBestOnRoadPriceForVariant,

  // Offers
  getOffersForVariant,
  getAllOffersForVariant,

  // Inventory / Dealers
  getInventoriesForVariant,

  // Leads / Analytics / Popularity
  getLeadsForVariant,
  getVariantAnalytics,
  incrementVariantPopularity,

  // Reviews & Ratings
  getVariantReviews,
  getVariantRatingAggregate,
  updateVariantRatingAggregate,

  // Search / Filter / Compare
  searchVariants,
  filterVariants,
  compareVariants,

  // Facets
  getVariantFacets,

  // Full Detail
  getVariantFullDetail,

  // Similar / Alternatives
  getSimilarVariants,
  getAlternativeVariantsByPrice,

  // Media & Popular
  getVariantMedia,
  getPopularVariants,

  // SEO
  ensureUniqueVariantSlug,

  /* ------------------ Aliases to match your controller/routes ------------------ */
  getCityPricesForVariant: (variantId, city) => getCityPrices(variantId, city),
  addOrUpdateCityPrice: (variantId, payload) => setCityPriceForVariant(variantId, payload),
  getCheapestCityPrice: (variantId, city) => getCheapestCityPriceForVariant(variantId, city),
  getBestPriceForVariant: (variantId, city) => getBestOnRoadPriceForVariant(variantId, city),

  getVariantOffers: (variantId) => getOffersForVariant(variantId),
  getVariantInventories: (variantId, city) => getInventoriesForVariant(variantId, city),

  recalcVariantRatings: (variantId) => updateVariantRatingAggregate(variantId),

  getAlternativeVariants: (variantId, delta, limit) =>
    getAlternativeVariantsByPrice(variantId, delta, limit),

  getVariantFullDetails: (variantId, options) => getVariantFullDetail(variantId, options),

  recalcVehiclePriceRangeForVariants: (vehicleId) => recalcVehiclePriceRange(vehicleId),
};

export default variantService;
