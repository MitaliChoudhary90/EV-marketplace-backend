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
  dealer as Dealer,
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

const getAllVehicles = async (query = {}, options = {}) => {
  const { page = 1, limit = 10, sortBy = 'insert_date', sortOrder = -1, select } = options;
  const skip = (page - 1) * limit;

  const [vehicles, total] = await Promise.all([
    Vehicle.find(query)
      .select(select || '')
      .sort({ [sortBy]: Number(sortOrder) })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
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

const getVehicleById = (id) => Vehicle.findById(id).lean();

const getVehicleBySlug = (slug) => Vehicle.findOne({ slug }).lean();

const updateVehicle = async (id, updateData) => {
  updateData.update_date = Date.now();
  return Vehicle.findByIdAndUpdate(id, updateData, { new: true }).lean();
};

const deleteVehicle = async (id) => {
  return Vehicle.findByIdAndDelete(id).lean();
};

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
  // Handle slug regeneration if name changed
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
  const updated = await Vehicle.findByIdAndUpdate(
    vehicleId,
    {
      $pull: { variants: { _id: new ObjectId(variantId) } },
      $set: { update_date: Date.now() },
    },
    { new: true }
  ).lean();

  // cleanup externals that were variant-scoped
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
/* City Prices / Best price                                                   */
/* -------------------------------------------------------------------------- */
const getCityPrices = async (variantId, city = null) => {
  const query = { variantId: new ObjectId(variantId) };
  if (city) query.city = city;
  return CityPrice.find(query).lean();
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

const getBestOnRoadPriceForVariant = async (variantId, city = null) => {
  const [cp, inv] = await Promise.all([
    getCityPrices(variantId, city),
    Inventory.find({
      variantId: new ObjectId(variantId),
      ...(city ? { city } : {}),
    })
      .sort({ onRoadPrice: 1 })
      .lean(),
  ]);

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
/* Offers (variant-level, vehicle-level can be added similarly if needed)     */
/* -------------------------------------------------------------------------- */
const getAllOffersForVariant = async (variantId) => {
  return Offer.find({ applicable_variants: new ObjectId(variantId) }).lean();
};

/* -------------------------------------------------------------------------- */
/* Reviews & Ratings                                                          */
/* -------------------------------------------------------------------------- */
const getVariantReviews = async (variantId) => {
  if (!Review) return [];
  return Review.find({ variantId }).lean();
};

const getVariantRatingAggregate = async (variantId) => {
  if (!Review) return { avg: 0, count: 0 };
  const res = await Review.aggregate([
    { $match: { variantId: new ObjectId(variantId) } },
    { $group: { _id: '$variantId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  return res[0] || { avg: 0, count: 0 };
};

const updateVariantRatingAggregate = async (variantId) => {
  const { avg, count } = await getVariantRatingAggregate(variantId);
  await Vehicle.updateOne(
    { 'variants._id': new ObjectId(variantId) },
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

/* -------------------------------------------------------------------------- */
/* Popularity (variant-level)                                                 */
/* -------------------------------------------------------------------------- */
const incrementVariantPopularity = async (vehicleId, variantId, field = 'views', inc = 1) => {
  const allowed = ['views', 'leads', 'shortlists'];
  const fld = allowed.includes(field) ? field : 'views';

  return Vehicle.findOneAndUpdate(
    { _id: new ObjectId(vehicleId), 'variants._id': new ObjectId(variantId) },
    {
      $inc: { [`variants.$.popularity.${fld}`]: inc },
      $set: { update_date: Date.now() },
    },
    { new: true }
  ).lean();
};

const getPopularVariants = async (limit = 10) => {
  const res = await Vehicle.aggregate([
    { $unwind: '$variants' },
    { $sort: { 'variants.popularity.views': -1 } },
    { $limit: limit },
    {
      $project: {
        vehicleId: '$_id',
        brandId: 1,
        bodyType: 1,
        'variant': '$variants',
      },
    },
  ]);
  return res;
};

/* -------------------------------------------------------------------------- */
/* Full Vehicle Detail (CarDekho-like)                                        */
/* -------------------------------------------------------------------------- */
const getVehicleFullDetail = async (vehicleId, { city } = {}) => {
  const vehicle = await Vehicle.findById(vehicleId).lean();
  if (!vehicle) return null;

  const variants = await Promise.all(
    (vehicle.variants || []).map(async (v) => {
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
/* SEARCH / FILTER / FACETS / COMPARE                                         */
/* -------------------------------------------------------------------------- */

/**
 * Search among embedded variants (plus a little on vehicle root)
 */
const searchVariants = async (keyword, options = {}) => {
  const {
    page = 1,
    limit = 10,
    sortBy = 'variants.insert_date',
    sortOrder = -1,
  } = options;

  const kw = keyword?.trim();
  if (!kw) {
    return {
      total: 0,
      page: Number(page),
      limit: Number(limit),
      totalPages: 0,
      variants: [],
    };
  }

  const match = {
    $or: [
      { 'variants.name': { $regex: kw, $options: 'i' } },
      { 'variants.tags': { $regex: kw, $options: 'i' } },
      { 'variants.fuelType': { $regex: kw, $options: 'i' } },
      { name: { $regex: kw, $options: 'i' } },
      { bodyType: { $regex: kw, $options: 'i' } },
      { tags: { $regex: kw, $options: 'i' } },
    ],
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
    Vehicle.aggregate([
      { $unwind: '$variants' },
      { $match: match },
      { $count: 'total' },
    ]),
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

/**
 * Filter on vehicle + variant together
 */
const filterVariants = async (filters = {}, options = {}) => {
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

  const {
    page = 1,
    limit = 10,
    sortBy = 'variants.exShowroomPrice',
    sortOrder = 1,
  } = options;

  const matchVehicle = {};
  if (brandId) matchVehicle.brandId = new ObjectId(brandId);
  if (bodyType) matchVehicle.bodyType = bodyType;
  if (isElectric != null) matchVehicle.isElectric = isElectric === 'true' || isElectric === true;

  const matchVariant = {};
  if (availabilityStatus) matchVariant['variants.availabilityStatus'] = availabilityStatus;
  if (seatingCapacity) matchVariant['variants.seatingCapacity'] = Number(seatingCapacity);

  const fuels = toArray(fuelTypes);
  if (fuels.length) matchVariant['variants.fuelType'] = { $in: fuels };

  const trans = toArray(transmissions);
  if (trans.length) matchVariant['variants.transmission'] = { $in: trans };

  const min = safeNumber(priceMin);
  const max = safeNumber(priceMax);
  if (min != null || max != null) {
    matchVariant['variants.exShowroomPrice'] = {};
    if (min != null) matchVariant['variants.exShowroomPrice'].$gte = min;
    if (max != null) matchVariant['variants.exShowroomPrice'].$lte = max;
  }

  const pipeline = [
    { $match: matchVehicle },
    { $unwind: '$variants' },
    { $match: matchVariant },
  ];

  const [docs, totalAgg] = await Promise.all([
    Vehicle.aggregate([
      ...pipeline,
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
    ]),
    Vehicle.aggregate([
      ...pipeline,
      { $count: 'total' },
    ]),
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

/**
 * Facets for sidebar (fuel, transmission, seating, availability, price buckets)
 */
const getVariantFacets = async (filters = {}) => {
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

  const matchVehicle = {};
  if (brandId) matchVehicle.brandId = new ObjectId(brandId);
  if (bodyType) matchVehicle.bodyType = bodyType;
  if (isElectric != null) matchVehicle.isElectric = isElectric === 'true' || isElectric === true;

  const matchVariant = {};
  if (availabilityStatus) matchVariant['variants.availabilityStatus'] = availabilityStatus;
  if (seatingCapacity) matchVariant['variants.seatingCapacity'] = Number(seatingCapacity);

  const fuels = toArray(fuelTypes);
  if (fuels.length) matchVariant['variants.fuelType'] = { $in: fuels };

  const trans = toArray(transmissions);
  if (trans.length) matchVariant['variants.transmission'] = { $in: trans };

  const min = safeNumber(priceMin);
  const max = safeNumber(priceMax);
  if (min != null || max != null) {
    matchVariant['variants.exShowroomPrice'] = {};
    if (min != null) matchVariant['variants.exShowroomPrice'].$gte = min;
    if (max != null) matchVariant['variants.exShowroomPrice'].$lte = max;
  }

  const PRICE_BUCKETS = [0, 5e5, 1e6, 2e6, 4e6, 1e7, 2e7];

  const res = await Vehicle.aggregate([
    { $match: matchVehicle },
    { $unwind: '$variants' },
    { $match: matchVariant },
    {
      $facet: {
        fuelType: [
          { $group: { _id: '$variants.fuelType', count: { $sum: 1 } } },
          { $project: { _id: 0, fuelType: '$_id', count: 1 } },
        ],
        transmission: [
          { $group: { _id: '$variants.transmission', count: { $sum: 1 } } },
          { $project: { _id: 0, transmission: '$_id', count: 1 } },
        ],
        seatingCapacity: [
          { $group: { _id: '$variants.seatingCapacity', count: { $sum: 1 } } },
          { $project: { _id: 0, seatingCapacity: '$_id', count: 1 } },
        ],
        availability: [
          { $group: { _id: '$variants.availabilityStatus', count: { $sum: 1 } } },
          { $project: { _id: 0, availabilityStatus: '$_id', count: 1 } },
        ],
        priceBuckets: [
          {
            $bucket: {
              groupBy: '$variants.exShowroomPrice',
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

/**
 * Compare VEHICLES: return vehicles + embedded variants + offers (vehicle-level)
 */
const compareVehicles = async (vehicleIds = []) => {
  const ids = vehicleIds.filter(ObjectId.isValid).map((id) => new ObjectId(id));
  if (!ids.length) return [];

  return Vehicle.aggregate([
    { $match: { _id: { $in: ids } } },
    {
      $lookup: {
        from: 'offers',
        localField: '_id',
        foreignField: 'applicable_vehicles',
        as: 'offers',
      },
    },
  ]);
};

/**
 * Compare VARIANTS: match inside embedded variants list
 */
const compareVariants = async (variantIds = []) => {
  const ids = variantIds.filter(ObjectId.isValid).map((id) => new ObjectId(id));
  if (!ids.length) return [];

  return Vehicle.aggregate([
    { $unwind: '$variants' },
    { $match: { 'variants._id': { $in: ids } } },
    {
      $lookup: {
        from: 'offers',
        let: { variantId: '$variants._id' },
        pipeline: [
          { $match: { $expr: { $in: ['$$variantId', '$applicable_variants'] } } },
        ],
        as: 'offers',
      },
    },
    {
      $lookup: {
        from: 'cityprices',
        localField: 'variants._id',
        foreignField: 'variantId',
        as: 'cityPrices',
      },
    },
    {
      $project: {
        vehicleId: '$_id',
        vehicleName: '$name',
        brandId: 1,
        bodyType: 1,
        variant: '$variants',
        offers: 1,
        cityPrices: 1,
      },
    },
  ]);
};

/* -------------------------------------------------------------------------- */
/* Similar & Alternatives                                                     */
/* -------------------------------------------------------------------------- */
const getSimilarVariants = async (vehicleId, variantId, limit = 10) => {
  const v = await Vehicle.findById(vehicleId, { variants: 1 }).lean();
  if (!v) return [];

  const current = (v.variants || []).find((x) => String(x._id) === String(variantId));
  if (!current) return [];

  return (v.variants || [])
    .filter((x) => String(x._id) !== String(variantId))
    .sort((a, b) => {
      // crude prioritisation
      const f1 = a.fuelType === current.fuelType ? 1 : 0;
      const f2 = b.fuelType === current.fuelType ? 1 : 0;
      if (f1 !== f2) return f2 - f1;
      const t1 = a.transmission === current.transmission ? 1 : 0;
      const t2 = b.transmission === current.transmission ? 1 : 0;
      if (t1 !== t2) return t2 - t1;
      return (a.exShowroomPrice || 0) - (b.exShowroomPrice || 0);
    })
    .slice(0, limit);
};

const getAlternativeVariantsByPrice = async (variantId, delta = 0.15, limit = 10) => {
  // Find the current variant and its price
  const doc = await Vehicle.aggregate([
    { $unwind: '$variants' },
    { $match: { 'variants._id': new ObjectId(variantId) } },
    { $project: { vehicleId: '$_id', bodyType: 1, brandId: 1, variant: '$variants' } },
  ]);

  if (!doc.length) return [];
  const { vehicleId, bodyType, variant } = doc[0];
  const price = variant.exShowroomPrice || 0;
  const min = price * (1 - delta);
  const max = price * (1 + delta);

  const alts = await Vehicle.aggregate([
    { $unwind: '$variants' },
    {
      $match: {
        'variants._id': { $ne: new ObjectId(variantId) },
        'variants.exShowroomPrice': { $gte: min, $lte: max },
      },
    },
    // Prefer same body type if available
    bodyType
      ? { $match: { bodyType } }
      : { $match: {} },
    { $sort: { 'variants.exShowroomPrice': 1 } },
    { $limit: limit },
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
/* Leads / Analytics (optional to keep parity with old code)                  */
/* -------------------------------------------------------------------------- */
const getLeadsForVehicle = async (vehicleId) => {
  return Lead.find({ vehicleId: new ObjectId(vehicleId) }).populate('dealerId userId').lean();
};

const getVehicleAnalytics = async (vehicleId) => {
  return Analytics.findOne({ vehicleId: new ObjectId(vehicleId) }).lean();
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

const getVehicleReviews = async (vehicleId) => {
  return Review.find({ vehicleId: new ObjectId(vehicleId) }).lean();
};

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


/**
 * Get the best on-road price for a given variant in a city.
 * It checks both city price and dealer inventory price and returns the lowest.
 */
const getBestPriceForVariant = async (variantId, city = null) => {
  if (!variantId || !ObjectId.isValid(variantId)) return null;

  // Fetch city prices and dealer inventories
  const [cityPrices, inventories] = await Promise.all([
    getCityPricesForVariant(variantId, city),
    getInventoriesForVariant(variantId, city),
  ]);

  let best = null;

  // Compare all prices and pick the best
  const consider = (price, source) => {
    if (price == null) return;
    if (!best || price < best.price) best = { price, source };
  };

  cityPrices.forEach((cp) => consider(cp.onRoadPrice ?? cp.price, { type: 'cityPrice', doc: cp }));
  inventories.forEach((inv) => consider(inv.price, { type: 'inventory', doc: inv }));

  return best;
};

/**
 * Get alternative variants based on price range (± delta% of the variant price).
 * It prioritizes alternatives from the same bodyType or brand.
 */
const getAlternativeVariants = async (variantId, delta = 0.15, limit = 10) => {
  if (!variantId || !ObjectId.isValid(variantId)) return [];

  const variant = await Vehicle.findOne(
    { 'variants._id': new ObjectId(variantId) },
    { variants: 1, brandId: 1, bodyType: 1 }
  ).lean();

  if (!variant) return [];

  // Find the specific variant within the vehicle
  const targetVariant = variant.variants.find((v) => v._id.toString() === variantId.toString());
  if (!targetVariant) return [];

  const min = targetVariant.exShowroomPrice * (1 - delta);
  const max = targetVariant.exShowroomPrice * (1 + delta);

  // Aggregate all vehicles and filter variants
  const alternatives = await Vehicle.aggregate([
    { $match: { _id: { $ne: variant._id } } },
    { $unwind: '$variants' },
    {
      $match: {
        'variants.exShowroomPrice': { $gte: min, $lte: max },
        $or: [
          { bodyType: variant.bodyType },
          { brandId: variant.brandId },
        ],
      },
    },
    { $limit: limit },
    {
      $project: {
        _id: 0,
        vehicleId: '$_id',
        vehicleName: '$name',
        variant: '$variants',
        brandId: 1,
        bodyType: 1,
      },
    },
  ]);

  return alternatives;
};

/* -------------------------------------------------------------------------- */
/* Export                                                                     */
/* -------------------------------------------------------------------------- */
export const vehicleService = {
  // Vehicle CRUD
  createVehicle,
  getAllVehicles,
  getVehicleById,
  getVehicleBySlug,
  updateVehicle,
  deleteVehicle,
  getVehiclesByBrandId,
  //getBestPriceForVariant,
  getAlternativeVariants,


  // Variants (embedded)
  addVariant,
  updateVariant,
  deleteVariant,
  bulkAddVariants,
  bulkUpdateVariants,

  // Prices
  recalcVehiclePriceRange,
  getCityPrices,
  getCityPriceForVariant,
  getCheapestCityPriceForVariant,
  getBestOnRoadPriceForVariant,

  // Offers
  getAllOffersForVariant,

  // Reviews & Ratings (variant-level & vehicle-level)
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

  // Full Vehicle Detail
  getVehicleFullDetail,

  // Search / Filter / Facets / Compare
  searchVariants,
  filterVariants,
  getVariantFacets,
  compareVehicles,
  compareVariants,

  // Similar & Alternatives
  getSimilarVariants,
  getAlternativeVariantsByPrice,

  // Leads / Analytics
  getLeadsForVehicle,
  getVehicleAnalytics,
};

export default vehicleService;
