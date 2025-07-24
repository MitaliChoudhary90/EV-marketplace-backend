// src/services/vehicle.service.js
import mongoose from 'mongoose';
const { ObjectId } = mongoose.Types;

import {
  vehicle as Vehicle,
  variant as Variant,
  inventory as Inventory,
  offer as Offer,
  cityPrice as CityPrice,
  dealer as Dealer,
  lead as Lead,
  analytics as Analytics,
  review as Review,
} from '../models/index.js';

const createVehicle = async (data) => {
  const name = data.name?.trim();
  const brandId = data.brandId;

  if (!name || !brandId) {
    throw Object.assign(new Error('Vehicle name and brandId are required'), { statusCode: 400 });
  }

  if (!ObjectId.isValid(brandId)) {
    throw Object.assign(new Error('Invalid brandId format'), { statusCode: 400 });
  }

  const existingVehicle = await Vehicle.findOne({ name, brandId });
  if (existingVehicle) {
    throw Object.assign(new Error('Vehicle with this name already exists for the brand'), { statusCode: 409 });
  }

  const vehicle = new Vehicle(data);
  const savedVehicle = await vehicle.save();
  await savedVehicle.populate('brandId');

  return savedVehicle;
};


const getAllVehicles = async (query = {}) => {
  return Vehicle.find(query).populate('brandId').lean();
};

const getVehicleById = async (id) => {
  return Vehicle.findById(id).populate('brandId').lean();
};

const updateVehicle = async (id, updateData) => {
  return Vehicle.findByIdAndUpdate(id, updateData, { new: true })
    .populate('brandId')
    .lean();
};

const deleteVehicle = async (id) => {
  // Fetch variant IDs for this vehicle
  const variants = await Variant.find({ vehicleId: id }, '_id');
  const variantIds = variants.map((v) => v._id);

  // Delete variant-scoped city prices
  if (variantIds.length) {
    await CityPrice.deleteMany({ variantId: { $in: variantIds } });
  }

  // Delete variants and inventory
  await Variant.deleteMany({ vehicleId: id });
  await Inventory.deleteMany({ vehicleId: id });

  // Vehicle-level delete
  return Vehicle.findByIdAndDelete(id);
};

const getVehiclesByBrandId = async (brandId) => {
  return Vehicle.find({ brandId }).populate('brandId').lean();
};

/* -------------------------------------------------------------------------- */
/*                         Price Range Recalculation                          */
/* -------------------------------------------------------------------------- */

const recalcVehiclePriceRange = async (vehicleId) => {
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

/* -------------------------------------------------------------------------- */
/*                              Variants of Vehicle                           */
/* -------------------------------------------------------------------------- */

const getVariantsByVehicle = async (vehicleId) => {
  return Variant.find({ vehicleId }).sort({ exShowroomPrice: 1 }).lean();
};

/* -------------------------------------------------------------------------- */
/*                           City Prices (Variant-Scoped)                     */
/* -------------------------------------------------------------------------- */

const getCityPricesForVehicle = async (vehicleId, city = null) => {
  const variants = await Variant.find({ vehicleId }, '_id').lean();
  const variantIds = variants.map((v) => v._id);

  const match = { variantId: { $in: variantIds } };
  if (city) match.city = city;

  return CityPrice.find(match).populate('variantId').lean();
};

const getCheapestCityPriceForVehicle = async (vehicleId, city) => {
  const prices = await getCityPricesForVehicle(vehicleId, city);
  if (!prices.length) return null;

  let sorted = prices.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
  return sorted[0];
};

/* -------------------------------------------------------------------------- */
/*                                 Offers                                     */
/* -------------------------------------------------------------------------- */

const getOffersForVehicle = async (vehicleId) => {
  const vehicleLevelOffers = await Offer.find({
    applicable_vehicles: new ObjectId(vehicleId),
  }).lean();

  const variants = await Variant.find({ vehicleId }, '_id').lean();
  const variantIds = variants.map((v) => v._id);

  const variantLevelOffers = await Offer.find({
    applicable_variants: { $in: variantIds },
  }).lean();

  const all = [...vehicleLevelOffers, ...variantLevelOffers];
  const map = new Map();
  all.forEach((o) => map.set(o._id.toString(), o));
  return Array.from(map.values());
};

/* -------------------------------------------------------------------------- */
/*                         Dealers Stocking Vehicle                           */
/* -------------------------------------------------------------------------- */

const getDealersWithStockForVehicle = async (vehicleId, city = null) => {
  const match = { vehicleId: new ObjectId(vehicleId), stock: { $gt: 0 } };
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

/* -------------------------------------------------------------------------- */
/*                                 Leads                                      */
/* -------------------------------------------------------------------------- */

const getLeadsForVehicle = async (vehicleId) => {
  return Lead.find({ vehicleId }).populate('dealerId userId').lean();
};

/* -------------------------------------------------------------------------- */
/*                                Analytics                                   */
/* -------------------------------------------------------------------------- */

const getVehicleAnalytics = async (vehicleId) => {
  return Analytics.findOne({ vehicleId }).lean();
};

const incrementVehiclePopularity = async (vehicleId, field = 'views', inc = 1) => {
  const allowed = ['views', 'leads', 'shortlists'];
  if (!allowed.includes(field)) field = 'views';

  return Vehicle.findByIdAndUpdate(
    vehicleId,
    { $inc: { [`popularity.${field}`]: inc }, update_date: Date.now() },
    { new: true }
  ).lean();
};

/* -------------------------------------------------------------------------- */
/*                                 Reviews                                    */
/* -------------------------------------------------------------------------- */

const getVehicleReviews = async (vehicleId) => {
  return Review.find({ vehicleId }).lean();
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

/* -------------------------------------------------------------------------- */
/*                             Search & Filter                                */
/* -------------------------------------------------------------------------- */

const searchVehicles = async (keyword) => {
  const kw = keyword?.trim();
  if (!kw) return [];
  return Vehicle.find({
    $or: [
      { name: { $regex: kw, $options: 'i' } },
      { bodyType: { $regex: kw, $options: 'i' } },
      { features: { $regex: kw, $options: 'i' } },
      { tags: { $regex: kw, $options: 'i' } },
    ],
  }).populate('brandId').lean();
};

const filterVehicles = async (filters = {}) => {
  const {
    brandId,
    bodyType,
    fuelTypes,
    transmissionTypes,
    seatingCapacity,
    priceMin,
    priceMax,
    launchStatus,
  } = filters;

  const pipeline = [];
  const matchVehicle = {};

  if (brandId) matchVehicle.brandId = new ObjectId(brandId);
  if (bodyType) matchVehicle.bodyType = bodyType;
  if (launchStatus) matchVehicle.launchStatus = launchStatus;
  if (seatingCapacity) matchVehicle.seatingCapacity = +seatingCapacity;
  if (fuelTypes?.length) matchVehicle.fuelTypes = { $in: fuelTypes };
  if (transmissionTypes?.length) matchVehicle.transmissionTypes = { $in: transmissionTypes };

  if (Object.keys(matchVehicle).length) {
    pipeline.push({ $match: matchVehicle });
  }

  if (priceMin != null || priceMax != null) {
    pipeline.push(
      {
        $lookup: {
          from: 'variants',
          localField: '_id',
          foreignField: 'vehicleId',
          as: 'variants',
        },
      },
      { $unwind: '$variants' },
      {
        $match: {
          ...(priceMin != null ? { 'variants.exShowroomPrice': { $gte: +priceMin } } : {}),
          ...(priceMax != null ? { 'variants.exShowroomPrice': { $lte: +priceMax } } : {}),
        },
      },
      { $group: { _id: '$_id', doc: { $first: '$$ROOT' } } },
      { $replaceRoot: { newRoot: '$doc' } }
    );
  }

  pipeline.push({ $sort: { name: 1 } });
  return Vehicle.aggregate(pipeline);
};

/* -------------------------------------------------------------------------- */
/*                                Compare                                     */
/* -------------------------------------------------------------------------- */

const compareVehicles = async (vehicleIds = []) => {
  const objectIds = vehicleIds.map((id) => new ObjectId(id));
  return Vehicle.aggregate([
    { $match: { _id: { $in: objectIds } } },
    {
      $lookup: {
        from: 'variants',
        localField: '_id',
        foreignField: 'vehicleId',
        as: 'variants',
      },
    },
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

/* -------------------------------------------------------------------------- */
/*                                Export                                      */
/* -------------------------------------------------------------------------- */

export const vehicleService = {
  createVehicle,
  getAllVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
  getVehiclesByBrandId,

  recalcVehiclePriceRange,
  getVariantsByVehicle,
  getCityPricesForVehicle,
  getCheapestCityPriceForVehicle,
  getOffersForVehicle,
  getDealersWithStockForVehicle,

  getLeadsForVehicle,
  getVehicleAnalytics,
  incrementVehiclePopularity,

  getVehicleReviews,
  getVehicleRatingAggregate,
  updateVehicleRatingAggregate,

  searchVehicles,
  filterVehicles,
  compareVehicles,
};
