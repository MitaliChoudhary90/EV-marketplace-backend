import mongoose from 'mongoose';
const { ObjectId } = mongoose.Types;

import {
  vehicle as Vehicle,
  brand as Brand,
  cityPrice as CityPrice,
  inventory as Inventory,
  offer as Offer,
  lead as Lead,
  analytics as Analytics,
  review as Review,
} from '../models/index.js';

/* -------------------------------------------------------------------------- */
/* Utils                                                                      */
/* -------------------------------------------------------------------------- */
const toArray = (v) => {
  if (!v) return [];
  if (Array.isArray(v)) return v.filter(Boolean);
  return String(v)
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
};

const safeNumber = (v) => (v == null || v === '' ? undefined : Number(v));

const slugify = (str = '') =>
  str
    .toString()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 120);

/* -------------------------------------------------------------------------- */
/* Price-range recalc                                                         */
/* -------------------------------------------------------------------------- */
const recalcVehiclePriceRange = async (vehicleId) => {
  if (!vehicleId || !ObjectId.isValid(vehicleId)) return null;

  const vehicle = await Vehicle.findById(vehicleId, 'variants').lean();
  if (!vehicle || !vehicle.variants || !vehicle.variants.length) {
    await Vehicle.findByIdAndUpdate(vehicleId, {
      $set: { exShowroomMin: null, exShowroomMax: null, update_date: Date.now() },
    });
    return { min: null, max: null };
  }

  const prices = vehicle.variants
    .filter((v)=>!v.isDeleted)
    .map((v) => v.exShowroomPrice)
    .filter((p) => typeof p === 'number');

  const min = prices.length ? Math.min(...prices) : null;
  const max = prices.length ? Math.max(...prices) : null;

  await Vehicle.findByIdAndUpdate(vehicleId, {
    $set: { exShowroomMin: min, exShowroomMax: max, update_date: Date.now() },
  });

  return { min, max };
};

/* -------------------------------------------------------------------------- */
/* SEO helpers                                                                */
/* -------------------------------------------------------------------------- */
const ensureUniqueVariantSlug = async (vehicleId, variantId, name) => {
  const base = slugify(name);
  let slug = base;
  let i = 1;

  while (true) {
    const exists = await Vehicle.findOne({
      _id: vehicleId,
      'variants.seo.slug': slug,
      ...(variantId ? { 'variants._id': { $ne: new ObjectId(variantId) } } : {}),
    })
      .select('_id')
      .lean();

    if (!exists) return slug;
    slug = `${base}-${i++}`;
  }
};

/* -------------------------------------------------------------------------- */
/* Vehicle CRUD                                                               */
/* -------------------------------------------------------------------------- */
const createVehicle = async (data) => {
  const vehicle = await Vehicle.create({
    ...data,
    insert_date: Date.now(),
    update_date: Date.now(),
  });
  return vehicle;
};


const getAllVehicles = async (filters, options) => {
  const {
    page = 1,
    limit = 10,
    sortBy = 'insert_date',
    sortOrder = -1,
    select = '',
    search = '',
    city = null,
  } = options;

  const query = { isDeleted: false, ...filters };

  if (search) {
    query.name = new RegExp(search, 'i');
  }

  const sortOptions = {};
  sortOptions[sortBy] = sortOrder;

  const projection = select || '';

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const vehicles = await Vehicle.find(query)
    .select(projection)
    .sort(sortOptions)
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Vehicle.countDocuments(query);

  return { vehicles, total };
};


const getVehicleById = (id) => Vehicle.findById(id).lean();
const getVehicleBySlug = (slug) => Vehicle.findOne({ slug }).lean();

const updateVehicle = async (id, updateData) => {
  updateData.update_date = Date.now();
  return Vehicle.findByIdAndUpdate(id, updateData, { new: true }).lean();
};

const deleteVehicle = async (id) => Vehicle.findByIdAndDelete(id).lean();

const getVehiclesByBrandId = async (brandId, { page = 1, limit = 10 } = {}) => {
  const skip = (page - 1) * limit;
  const [vehicles, total] = await Promise.all([
    Vehicle.find({ brandId }).skip(skip).limit(limit).lean(),
    Vehicle.countDocuments({ brandId }),
  ]);

  return {
    total,
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(total / limit),
    vehicles,
  };
};

/* -------------------------------------------------------------------------- */
/* Variants (embedded) CRUD                                                   */
/* -------------------------------------------------------------------------- */
const addVariant = async (vehicleId, variantData) => {
  const slug = await ensureUniqueVariantSlug(vehicleId, null, variantData.name);
  const data = {
    ...variantData,
    'seo.slug': slug,
    insert_date: Date.now(),
    update_date: Date.now(),
  };

  const updated = await Vehicle.findByIdAndUpdate(
    vehicleId,
    { $push: { variants: data }, $set: { update_date: Date.now() } },
    { new: true }
  ).lean();

  await recalcVehiclePriceRange(vehicleId);
  return updated;
};

const updateVariant = async (vehicleId, variantId, payload) => {
  const setOps = {};
  if (payload?.name) {
    const slug = await ensureUniqueVariantSlug(vehicleId, variantId, payload.name);
    setOps['variants.$.seo'] = { ...(payload.seo || {}), slug };
  }

  const updated = await Vehicle.findOneAndUpdate(
    { _id: vehicleId, 'variants._id': new ObjectId(variantId) },
    {
      $set: {
        ...Object.fromEntries(Object.entries(payload).map(([k, v]) => [`variants.$.${k}`, v])),
        ...setOps,
        update_date: Date.now(),
      },
    },
    { new: true }
  ).lean();

  await recalcVehiclePriceRange(vehicleId);
  return updated;
};

const deleteVariant = async (vehicleId, variantId) => {
  const updated = await Vehicle.findOneAndUpdate(
    { _id: vehicleId, 'variants._id': new ObjectId(variantId) },
    {
      $set: {
        'variants.$.isDeleted': true,
        update_date: Date.now(),
      },
    },
    { new: true }
  ).lean();

  await CityPrice.deleteMany({ variantId });
  await Inventory.deleteMany({ variantId });
  await Offer.updateMany({ applicable_variants: variantId }, { $pull: { applicable_variants: variantId } });

  await recalcVehiclePriceRange(vehicleId);
  return updated;
};

const bulkAddVariants = async (vehicleId, variants = []) => {
  if (!variants.length) return [];

  const prepared = [];
  for (const v of variants) {
    const slug = await ensureUniqueVariantSlug(vehicleId, null, v.name);
    prepared.push({
      ...v,
      'seo.slug': slug,
      insert_date: Date.now(),
      update_date: Date.now(),
    });
  }

  const updated = await Vehicle.findByIdAndUpdate(
    vehicleId,
    { $push: { variants: { $each: prepared } }, $set: { update_date: Date.now() } },
    { new: true }
  ).lean();

  await recalcVehiclePriceRange(vehicleId);
  return updated;
};

const bulkUpdateVariants = async (vehicleId, variantUpdates = []) => {
  const v = await Vehicle.findById(vehicleId).lean();
  if (!v) return null;

  const map = new Map(variantUpdates.map((u) => [String(u._id), u]));
  const merged = await Promise.all(
    v.variants.map(async (variant) => {
      const u = map.get(String(variant._id));
      if (!u) return variant;

      if (u.name && u.name !== variant.name) {
        const slug = await ensureUniqueVariantSlug(vehicleId, variant._id, u.name);
        u.seo = { ...(u.seo || {}), slug };
      }

      return { ...variant, ...u, update_date: Date.now() };
    })
  );

  const updated = await Vehicle.findByIdAndUpdate(
    vehicleId,
    { $set: { variants: merged, update_date: Date.now() } },
    { new: true }
  ).lean();

  await recalcVehiclePriceRange(vehicleId);
  return updated;
};

/* -------------------------------------------------------------------------- */
/* Utility: Paginate + Search                                                 */
/* -------------------------------------------------------------------------- */
const applyPaginationAndSearch = (query, { page = 1, limit = 10, search = '' }, searchableFields = []) => {
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const filter = search
    ? {
        $or: searchableFields.map((field) => ({
          [field]: { $regex: search, $options: 'i' }
        }))
      }
    : {};
  return { filter, skip, limit: parseInt(limit) };
};

/* -------------------------------------------------------------------------- */
/* City Prices                                                                */
/* -------------------------------------------------------------------------- */
const getCityPrices = async (variantId, city = null, queryParams = {}) => {
  const query = { variantId: new ObjectId(variantId) };
  if (city) query.city = city;

  const { filter, skip, limit } = applyPaginationAndSearch(queryParams, queryParams, ['city']);
  const finalQuery = { ...query, ...filter };

  const [data, total] = await Promise.all([
    CityPrice.find(finalQuery).skip(skip).limit(limit).lean(),
    CityPrice.countDocuments(finalQuery)
  ]);

  return { data, total, page: queryParams.page || 1 };
};

const getCityPriceForVariant = async (variantId, payload) => {
  const { city, price, onRoadPrice, breakdown } = payload;
  return CityPrice.findOneAndUpdate(
    { variantId: new ObjectId(variantId), city },
    {
      $set: {
        price,
        onRoadPrice,
        breakdown: breakdown || {},
        update_date: Date.now()
      },
      $setOnInsert: {
        variantId: new ObjectId(variantId),
        insert_date: Date.now()
      }
    },
    { new: true, upsert: true }
  ).lean();
};

/* -------------------------------------------------------------------------- */
/* Inventory                                                                  */
/* -------------------------------------------------------------------------- */
const getInventoriesForVariant = async (variantId, city = null, queryParams = {}) => {
  const query = { variantId: new ObjectId(variantId) };
  if (city) query.city = city;

  const { filter, skip, limit } = applyPaginationAndSearch(queryParams, queryParams, ['city', 'dealerName']);
  const finalQuery = { ...query, ...filter };

  const [data, total] = await Promise.all([
    Inventory.find(finalQuery).skip(skip).limit(limit).lean(),
    Inventory.countDocuments(finalQuery)
  ]);

  return { data, total, page: queryParams.page || 1 };
};

/* -------------------------------------------------------------------------- */
/* Best Price                                                                 */
/* -------------------------------------------------------------------------- */
const getBestPriceForVariant = async (variantId, city = null) => {
  if (!variantId || !ObjectId.isValid(variantId)) return null;

  const [cityPricesRes, inventoriesRes] = await Promise.all([
    getCityPrices(variantId, city),
    getInventoriesForVariant(variantId, city)
  ]);

  const cityPrices = cityPricesRes?.data || [];
  const inventories = inventoriesRes?.data || [];

  let best = null;
  const consider = (price, source) => {
    if (price == null) return;
    if (!best || price < best.price) best = { price, source };
  };

  cityPrices.forEach((cp) => consider(cp.onRoadPrice ?? cp.price, { type: 'cityPrice', doc: cp }));
  inventories.forEach((inv) => consider(inv.onRoadPrice ?? inv.price, { type: 'inventory', doc: inv }));

  return best;
};

const getCheapestCityPriceForVariant = async (variantId, city = null) => {
  const result = await getCityPrices(variantId, city);
  const prices = result?.data || [];

  if (!prices.length) return null;
  const getNum = (p) => p.onRoadPrice ?? p.price ?? Number.MAX_SAFE_INTEGER;

  return prices.sort((a, b) => getNum(a) - getNum(b))[0];
};

const getBestOnRoadPriceForVariant = async (variantId, city = null) => {
  const [cpRes, inv] = await Promise.all([
    getCityPrices(variantId, city),
    Inventory.find({ variantId: new ObjectId(variantId), ...(city ? { city } : {}) })
      .sort({ onRoadPrice: 1 })
      .lean()
  ]);

  const cp = cpRes?.data || [];

  let best = null;
  const consider = (price, source) => {
    if (price == null) return;
    if (!best || price < best.price) best = { price, source };
  };

  cp.forEach((x) => consider(x.onRoadPrice ?? x.price, { type: 'cityPrice', doc: x }));
  inv.forEach((x) => consider(x.onRoadPrice, { type: 'inventory', doc: x }));

  return best;
};

/* -------------------------------------------------------------------------- */
/* Offers                                                                     */
/* -------------------------------------------------------------------------- */
const getAllOffersForVariant = async (variantId, queryParams = {}) => {
  const query = { applicable_variants: new ObjectId(variantId) };

  const { filter, skip, limit } = applyPaginationAndSearch(queryParams, queryParams, ['title', 'description']);
  const finalQuery = { ...query, ...filter };

  const [data, total] = await Promise.all([
    Offer.find(finalQuery).skip(skip).limit(limit).lean(),
    Offer.countDocuments(finalQuery)
  ]);

  return { data, total, page: queryParams.page || 1 };
};

/* -------------------------------------------------------------------------- */
/* Reviews & Ratings                                                          */
/* -------------------------------------------------------------------------- */
const getVariantReviews = async (variantId) => Review.find({ variantId }).lean();
const getVariantRatingAggregate = async (variantId) => {
  const res = await Review.aggregate([
    { $match: { variantId: new ObjectId(variantId) } },
    { $group: { _id: '$variantId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  return res[0] || { avg: 0, count: 0 };
};

const updateVariantRatingAggregate = async (variantId) => {
  const { avg, count } = await getVariantRatingAggregate(variantId);
  await Vehicle.updateOne(
    { 'variants._id': new ObjectId(variantId), 'variants.isDeleted':{$ne:true} },
    {
      $set: {
        'variants.$.ratings.userRatingAvg': avg || 0,
        'variants.$.ratings.totalUserReviews': count || 0,
        update_date: Date.now(),
      },
    }
  );
  return { avg, count };
};

const getVehicleReviews = async (vehicleId) => Review.find({ vehicleId: new ObjectId(vehicleId) }).lean();
const getVehicleRatingAggregate = async (vehicleId) => {
  const agg = await Review.aggregate([
    { $match: { vehicleId: new ObjectId(vehicleId) } },
    { $group: { _id: '$vehicleId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  return agg[0] || { avg: 0, count: 0 };
};

const updateVehicleRatingAggregate = async (vehicleId) => {
  const { avg, count } = await getVehicleRatingAggregate(vehicleId);
  await Vehicle.findByIdAndUpdate(vehicleId, {
    $set: {
      'ratings.userRatingAvg': avg || 0,
      'ratings.totalUserReviews': count || 0,
      update_date: Date.now(),
    },
  });
  return { avg, count };
};

/* -------------------------------------------------------------------------- */
/* Popularity                                                                 */
/* -------------------------------------------------------------------------- */
const incrementVariantPopularity = async (vehicleId, variantId, field = 'views', inc = 1) => {
  const allowed = ['views', 'leads', 'shortlists'];
  const fld = allowed.includes(field) ? field : 'views';

  return Vehicle.findOneAndUpdate(
    { _id: new ObjectId(vehicleId), 
      'variants._id': new ObjectId(variantId),
      'variants.isDeleted':{$ne:true}
     },
      
    {
      $inc: { [`variants.$.popularity.${fld}`]: inc },
      $set: { update_date: Date.now() },
    },
    { new: true }
  ).lean();
};

const incrementVehiclePopularity = async (vehicleId, field = 'views', inc = 1) => {
  const allowed = ['views', 'leads', 'shortlists'];
  const fld = allowed.includes(field) ? field : 'views';

  return Vehicle.findByIdAndUpdate(
    vehicleId,
    { $inc: { [`popularity.${fld}`]: inc }, update_date: Date.now() },
    { new: true }
  ).lean();
};

const getPopularVariants = async (limit = 10) => {
  return Vehicle.aggregate([
    { $unwind: '$variants' },
    { $match: { 'variants.isDeleted': { $ne: true } } },
    { $sort: { 'variants.popularity.views': -1 } },
    { $limit: limit },
    {
      $project: {
        vehicleId: '$_id',
        brandId: 1,
        bodyType: 1,
        variant: '$variants',
      },
    },
  ]);
};

/* -------------------------------------------------------------------------- */
/* Full Vehicle Detail                                                        */
/* -------------------------------------------------------------------------- */
const getVehicleFullDetail = async (vehicleId, { city } = {}) => {
  const vehicle = await Vehicle.findById(vehicleId).lean();
  if (!vehicle) return null;

  const variants = await Promise.all(
    (vehicle.variants || []).filter(v=>!v.isDeleted).map(async (v) => {
      const [cityPrices, bestPrice, offers, reviews, ratingAgg, analytics] = await Promise.all([
        getCityPrices(v._id, city),
        getBestOnRoadPriceForVariant(v._id, city),
        getAllOffersForVariant(v._id),
        getVariantReviews(v._id),
        getVariantRatingAggregate(v._id),
        Analytics.findOne({ variantId: v._id }).lean(),
      ]);

      return {
        ...v,
        prices: { cityPrices, bestPrice },
        offers,
        reviews,
        ratings: ratingAgg,
        analytics,
      };
    })
  );

  return { ...vehicle, variants };
};

/* -------------------------------------------------------------------------- */
/* Search / Filter / Facets / Compare                                         */
/* -------------------------------------------------------------------------- */
const searchVariants = async (keyword, options = {}) => {
  const { page = 1, limit = 10, sortBy = 'variants.insert_date', sortOrder = -1 } = options;
  const kw = keyword?.trim();
  if (!kw) {
    return { total: 0, page: Number(page), limit: Number(limit), totalPages: 0, variants: [] };
  }

  const match = {
    $and: [
      {'variants.isDeleted':{$ne:true}},
      {
        $or: [
      { 'variants.name': { $regex: kw, $options: 'i' } },
      { 'variants.tags': { $regex: kw, $options: 'i' } },
      { 'variants.fuelType': { $regex: kw, $options: 'i' } },
      { name: { $regex: kw, $options: 'i' } },
      { bodyType: { $regex: kw, $options: 'i' } },
      { tags: { $regex: kw, $options: 'i' } },
    ],
      }
    ]
    
  };

  const pipeline = [
    { $unwind: '$variants' },
    { $match: match },
    { $sort: { [sortBy]: Number(sortOrder) } },
    { $skip: (page - 1) * limit },
    { $limit: Number(limit) },
    {
      $project: {
        vehicleId: '$_id',
        vehicleName: '$name',
        brandId: 1,
        bodyType: 1,
        variant: '$variants',
      },
    },
  ];

  const [docs, totalAgg] = await Promise.all([
    Vehicle.aggregate(pipeline),
    Vehicle.aggregate([{ $unwind: '$variants' }, { $match: match }, { $count: 'total' }]),
  ]);

  const total = totalAgg?.[0]?.total || 0;
  return {
    total,
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(total / limit),
    variants: docs,
  };
};

const filterVehicles = async (filters, { page = 1, limit = 10, sortBy = 'insert_date', sortOrder = -1 } = {}) => {
  const query = {};
  if (filters.brandId) query.brandId = new ObjectId(filters.brandId);
  if (filters.bodyType) query.bodyType = filters.bodyType;
  if (filters.priceMin || filters.priceMax) {
    query.exShowroomMin = { $gte: safeNumber(filters.priceMin) || 0 };
    query.exShowroomMax = { $lte: safeNumber(filters.priceMax) || Number.MAX_SAFE_INTEGER };
  }

  const skip = (page - 1) * limit;
  const [vehicles, total] = await Promise.all([
    Vehicle.find(query).sort({ [sortBy]: sortOrder }).skip(skip).limit(limit).lean(),
    Vehicle.countDocuments(query),
  ]);

  return {
    total,
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(total / limit),
    vehicles,
  };
};

const filterVariants = async (filters, options) => {
  const {
    brandId,
    bodyType,
    fuelTypes,
    transmissions,
    seatingCapacity,
    priceMin,
    priceMax,
    availabilityStatus,
    isElectric,
  } = filters;

  const matchStage = {
    'variants.isDeleted': { $ne: true }, // only non-deleted
  };

  if (brandId) matchStage.brandId = new ObjectId(brandId);
  if (bodyType) matchStage.bodyType = bodyType;
  if (isElectric !== undefined) matchStage.isElectric = isElectric === 'true';
  if (seatingCapacity) matchStage['variants.seatingCapacity'] = +seatingCapacity;
  if (availabilityStatus) matchStage['variants.availabilityStatus'] = availabilityStatus;
  if (fuelTypes?.length) matchStage['variants.fuelType'] = { $in: fuelTypes };
  if (transmissions?.length) matchStage['variants.transmission'] = { $in: transmissions };
  if (priceMin || priceMax) {
    matchStage['variants.exShowroomPrice'] = {};
    if (priceMin) matchStage['variants.exShowroomPrice'].$gte = +priceMin;
    if (priceMax) matchStage['variants.exShowroomPrice'].$lte = +priceMax;
  }

  const sortStage = {};
  if (options.sortBy) {
    sortStage[`variants.${options.sortBy}`] = options.sortOrder === 'desc' ? -1 : 1;
  }

  const page = options.page || 1;
  const limit = options.limit || 10;
  const skip = (page - 1) * limit;

  const pipeline = [
    { $unwind: '$variants' },
    { $match: matchStage },
    { $sort: Object.keys(sortStage).length ? sortStage : { 'variants.exShowroomPrice': 1 } },
    {
      $facet: {
        data: [
          { $skip: skip },
          { $limit: limit },
          {
            $project: {
              vehicleId: '$_id',
              brandId: 1,
              bodyType: 1,
              name: 1,
              variant: '$variants',
            },
          },
        ],
        totalCount: [{ $count: 'count' }],
      },
    },
  ];

  const result = await Vehicle.aggregate(pipeline);
  const data = result[0]?.data || [];
  const totalDocs = result[0]?.totalCount?.[0]?.count || 0;

  return {
    data,
    totalDocs,
    page,
    limit,
    totalPages: Math.ceil(totalDocs / limit),
  };
};

const getFilterFacets = async () => {
  const [brands, bodyTypes] = await Promise.all([
    Brand.find().select('name').lean(),
    Vehicle.distinct('bodyType'),
  ]);
  return { brands, bodyTypes };
};

const compareVariants = async (variantIds = []) => {
  const ids = variantIds.map((id) => new ObjectId(id));
  const vehicles = await Vehicle.find({ 'variants._id': { $in: ids } }).lean();

  const results = [];
  vehicles.forEach((v) => {
    v.variants.forEach((variant) => {
      if (!variant.isDeleted && ids.some((x) => String(x) === String(variant._id))) {
        results.push({ vehicleId: v._id, vehicleName: v.name, variant });
      }
    });
  });
  return results;
};

/* -------------------------------------------------------------------------- */
/* Similar & Alternatives                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Return “similar” variants **inside the same vehicle** (same model) by lightly
 * prioritising (fuelType, transmission) similarity, then by nearest price.
 */
export const getSimilarVariants = async (vehicleId, variantId, limit = 10) => {
  if (!ObjectId.isValid(vehicleId) || !ObjectId.isValid(variantId)) return [];

  const doc = await Vehicle.findById(vehicleId, { variants: 1 }).lean();
  if (!doc) return [];

  const current = (doc.variants || []).find(v => String(v._id) === String(variantId));
  if (!current) return [];

  return (doc.variants || [])
    .filter(v => !v.isDeleted && String(v._id) !== String(variantId))
    .sort((a, b) => {
      // crude prioritisation: same fuelType, then same transmission, then price asc
      const sameFuelA = a.fuelType === current.fuelType ? 1 : 0;
      const sameFuelB = b.fuelType === current.fuelType ? 1 : 0;
      if (sameFuelA !== sameFuelB) return sameFuelB - sameFuelA;

      const sameTransA = a.transmission === current.transmission ? 1 : 0;
      const sameTransB = b.transmission === current.transmission ? 1 : 0;
      if (sameTransA !== sameTransB) return sameTransB - sameTransA;

      return (a.exShowroomPrice || 0) - (b.exShowroomPrice || 0);
    })
    .slice(0, Number(limit));
};

/**
 * Return “alternative” variants **across vehicles** in a ±delta price band
 * (default 15%), preferring the same bodyType; falls back to any brand/vehicle
 * within that band.
 */
export const getAlternativeVariants = async (
  variantId,
  delta = 0.15,
  limit = 10
) => {
  if (!ObjectId.isValid(variantId)) return [];

  // find the host vehicle + the specific embedded variant
  const host = await Vehicle.aggregate([
    { $unwind: '$variants' },
    { $match: { 'variants._id': new ObjectId(variantId) } },
    {
      $project: {
        vehicleId: '$_id',
        bodyType: 1,
        brandId: 1,
        variant: '$variants',
      },
    },
  ]);

  if (!host.length) return [];

  const { bodyType, variant } = host[0];
  const basePrice = variant.exShowroomPrice || 0;
  const min = basePrice * (1 - Number(delta));
  const max = basePrice * (1 + Number(delta));

  // search alternatives across all vehicles
  const alts = await Vehicle.aggregate([
    { $unwind: '$variants' },
    {
      $match: {
        'variants._id': { $ne: new ObjectId(variantId) },
        'variants.exShowroomPrice': { $gte: min, $lte: max },
        'variants.isDeleted': { $ne: true },
        ...(bodyType ? { bodyType } : {}),
      },
    },
    { $sort: { 'variants.exShowroomPrice': 1 } },
    { $limit: Number(limit) },
    {
      $project: {
        vehicleId: '$_id',
        vehicleName: '$name',
        brandId: 1,
        bodyType: 1,
        variant: '$variants',
      },
    },
  ]);

  return alts;
};

/* -------------------------------------------------------------------------- */
/* Exports                                                                    */
/* -------------------------------------------------------------------------- */
export const vehicleService={
  createVehicle,
  getAllVehicles,
  getVehicleById,
  getVehicleBySlug,
  updateVehicle,
  deleteVehicle,
  getVehiclesByBrandId,
  addVariant,
  updateVariant,
  deleteVariant,
  bulkAddVariants,
  bulkUpdateVariants,
  getCityPrices,
  getCityPriceForVariant,
  getInventoriesForVariant,
  getBestPriceForVariant,
  getCheapestCityPriceForVariant,
  getBestOnRoadPriceForVariant,
  getAllOffersForVariant,
  getVariantReviews,
  getVariantRatingAggregate,
  updateVariantRatingAggregate,
  getVehicleReviews,
  getVehicleRatingAggregate,
  updateVehicleRatingAggregate,
  incrementVariantPopularity,
  incrementVehiclePopularity,
  getPopularVariants,
  getVehicleFullDetail,
  searchVariants,
  filterVehicles,
  filterVariants,
  getFilterFacets,
  compareVariants,
  getSimilarVariants,
  getAlternativeVariants
};

export default vehicleService;