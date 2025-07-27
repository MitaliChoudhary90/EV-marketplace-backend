// src/services/inventory.service.js
import mongoose from 'mongoose';
const { ObjectId } = mongoose.Types;

import {
  inventory as Inventory,
  dealer as Dealer,
  vehicle as Vehicle,
  variant as Variant,
  brand as Brand,
  offer as Offer,
  cityPrice as CityPrice,
  lead as Lead,
  analytics as Analytics,
} from '../models/index.js';

/* -------------------------------------------------------------------------- */
/*                               Helper utils                                 */
/* -------------------------------------------------------------------------- */

const toArray = (v) => {
  if (!v) return [];
  if (Array.isArray(v)) return v.filter(Boolean);
  return String(v)
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
};

const safeNum = (v) => (v == null || v === '' ? undefined : Number(v));

/* -------------------------------------------------------------------------- */
/*                                 CRUD                                        */
/* -------------------------------------------------------------------------- */

/**
 * Create one inventory row
 * (optionally can auto-pick city from dealer.contactInfo.city)
 */
const createInventory = async (payload) => {
  const now = Date.now();
  const data = {
    ...payload,
    insert_date: now,
    update_date: now,
  };

  // (Optional) If city not provided, infer from dealer
  if (!data.city && data.dealerId) {
    const dealer = await Dealer.findById(data.dealerId, 'contactInfo.city').lean();
    if (dealer?.contactInfo?.city) data.city = dealer.contactInfo.city;
  }

  const doc = await Inventory.create(data);
  return doc.populate('dealerId vehicleId variantId');
};

/**
 * Bulk create or update (by dealerId+variantId, or by _id if given)
 * Useful for CSV imports / periodic sync from DMS
 */
const bulkUpsertInventories = async (rows = []) => {
  if (!rows.length) return { matched: 0, modified: 0, upserted: 0 };

  const ops = rows.map((r) => {
    const filter = r._id
      ? { _id: new ObjectId(r._id) }
      : {
          dealerId: new ObjectId(r.dealerId),
          variantId: new ObjectId(r.variantId),
        };

    const update = {
      ...r,
      update_date: Date.now(),
      ...(r.insert_date ? {} : { insert_date: Date.now() }),
    };

    return {
      updateOne: {
        filter,
        update: { $set: update, $setOnInsert: { insert_date: Date.now() } },
        upsert: true,
      },
    };
  });

  const res = await Inventory.bulkWrite(ops, { ordered: false });
  return {
    matched: res.nMatched || 0,
    modified: res.nModified || 0,
    upserted: res.nUpserted || Object.keys(res.upsertedIds || {}).length,
  };
};

const getInventoryById = async (id) => {
  return Inventory.findById(id)
    .populate('dealerId vehicleId variantId')
    .lean();
};

const updateInventory = async (id, updateData) => {
  updateData.update_date = Date.now();
  return Inventory.findByIdAndUpdate(id, updateData, { new: true })
    .populate('dealerId vehicleId variantId')
    .lean();
};

const deleteInventory = async (id) => {
  return Inventory.findByIdAndDelete(id).lean();
};

/* -------------------------------------------------------------------------- */
/*                        Pagination + Rich Filtering                          */
/* -------------------------------------------------------------------------- */

/**
 * getAllInventories:
 * Filters:
 *  - brandId, dealerId, vehicleId, variantId
 *  - city, inStock (true/false), color (string/array)
 *  - priceMin / priceMax
 * Sort: sortBy, sortOrder
 * Pagination: page, limit
 * Select: comma separated field list
 */
const getAllInventories = async (filters = {}, options = {}) => {
  const {
    brandId,
    dealerId,
    vehicleId,
    variantId,
    city,
    inStock,
    colors,

    priceMin,
    priceMax,
  } = filters;

  const {
    page = 1,
    limit = 20,
    sortBy = 'update_date',
    sortOrder = -1,
    select,
    populate = true,
  } = options;

  const query = {};

  if (dealerId) query.dealerId = new ObjectId(dealerId);
  if (vehicleId) query.vehicleId = new ObjectId(vehicleId);
  if (variantId) query.variantId = new ObjectId(variantId);
  if (city) query.city = city;

  if (inStock != null) {
    // can be boolean or "true"/"false"
    const boolVal =
      typeof inStock === 'string' ? inStock.toLowerCase() === 'true' : !!inStock;
    if (boolVal) query.stockAvailable = true;
    else query.$or = [{ stockAvailable: false }, { stockAvailable: { $exists: false } }];
  }

  const cols = toArray(colors);
  if (cols.length) {
    query.colorOptions = { $in: cols };
  }

  const min = safeNum(priceMin);
  const max = safeNum(priceMax);
  if (min != null || max != null) {
    query.onRoadPrice = {};
    if (min != null) query.onRoadPrice.$gte = min;
    if (max != null) query.onRoadPrice.$lte = max;
  }

  // Filter by brandId through dealer->brandId or vehicle->brandId (choose path that exists)
  // Assuming Dealer has brandId, we can join after query to ensure brand filter
  let pipeline = [{ $match: query }];

  if (brandId) {
    pipeline.push(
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
        $match: { 'dealer.brandId': new ObjectId(brandId) },
      }
    );
  }

  // Count total
  const [paged, total] = await Promise.all([
    Inventory.aggregate([
      ...pipeline,
      { $sort: { [sortBy]: Number(sortOrder) } },
      { $skip: (page - 1) * limit },
      { $limit: Number(limit) },
    ]),
    Inventory.aggregate([
      ...pipeline,
      { $count: 'total' },
    ]),
  ]);

  if (populate) {
    // Manually populate basic refs for the returned docs (since we used aggregate)
    const ids = paged.map((d) => d._id);
    const populated = await Inventory.find({ _id: { $in: ids } })
      .select(select || '')
      .populate('dealerId vehicleId variantId')
      .lean();
    const map = new Map(populated.map((p) => [p._id.toString(), p]));
    const docs = paged.map((a) => map.get(a._id.toString()) || a);
    return {
      total: total?.[0]?.total || 0,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil((total?.[0]?.total || 0) / limit),
      inventories: docs,
    };
  }

  return {
    total: total?.[0]?.total || 0,
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil((total?.[0]?.total || 0) / limit),
    inventories: paged,
  };
};

/* -------------------------------------------------------------------------- */
/*                   Dealer / Vehicle / Variant centric getters               */
/* -------------------------------------------------------------------------- */

const getDealerInventory = async (dealerId, options = {}) => {
  return getAllInventories({ dealerId }, options);
};

const getVehicleInventory = async (vehicleId, options = {}) => {
  return getAllInventories({ vehicleId }, options);
};

const getVariantInventory = async (variantId, options = {}) => {
  return getAllInventories({ variantId }, options);
};

/**
 * For a given vehicle, grouped by dealer, with stock/price info
 */
const groupInventoryByDealerForVehicle = async (vehicleId, city = null) => {
  const match = { vehicleId: new ObjectId(vehicleId) };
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
      $group: {
        _id: '$dealerId',
        dealer: { $first: '$dealer' },
        variants: {
          $push: {
            variantId: '$variantId',
            onRoadPrice: '$onRoadPrice',
            stockAvailable: '$stockAvailable',
            colorOptions: '$colorOptions',
          },
        },
        minPrice: { $min: '$onRoadPrice' },
        maxPrice: { $max: '$onRoadPrice' },
        totalSkus: { $sum: 1 },
        inStockSkus: {
          $sum: { $cond: [{ $eq: ['$stockAvailable', true] }, 1, 0] },
        },
      },
    },
    {
      $project: {
        _id: 0,
        dealerId: '$_id',
        dealerName: '$dealer.dealerName',
        contactInfo: '$dealer.contactInfo',
        status: '$dealer.status',
        minPrice: 1,
        maxPrice: 1,
        totalSkus: 1,
        inStockSkus: 1,
        variants: 1,
      },
    },
  ]);
};

/* -------------------------------------------------------------------------- */
/*                       Best price / Cheapest resolver                       */
/* -------------------------------------------------------------------------- */

/**
 * Best/cheapest price for a variant in a city using Inventory (dealer price) and CityPrice fallback
 */
const getBestDealerPriceForVariant = async (variantId, city = null) => {
  const q = { variantId: new ObjectId(variantId) };
  if (city) q.city = city;

  const inv = await Inventory.find(q, 'onRoadPrice dealerId city')
    .sort({ onRoadPrice: 1 })
    .limit(1)
    .populate('dealerId', 'dealerName contactInfo')
    .lean();

  if (inv.length) {
    return { source: 'inventory', ...inv[0] };
  }

  // fallback to CityPrice
  const cp = await CityPrice.find(q).sort({ onRoadPrice: 1, price: 1 }).limit(1).lean();
  if (cp.length) {
    return { source: 'cityPrice', ...cp[0] };
  }

  return null;
};

const getBestDealerPriceForVehicle = async (vehicleId, city = null) => {
  const q = { vehicleId: new ObjectId(vehicleId) };
  if (city) q.city = city;

  const inv = await Inventory.find(q, 'onRoadPrice dealerId variantId city')
    .sort({ onRoadPrice: 1 })
    .limit(1)
    .populate('dealerId', 'dealerName contactInfo')
    .lean();

  if (inv.length) {
    return { source: 'inventory', ...inv[0] };
  }

  // fallback: compute via CityPrice variant-scope
  const variants = await Variant.find({ vehicleId }, '_id').lean();
  const vIds = variants.map((v) => v._id);
  const cpQuery = { variantId: { $in: vIds } };
  if (city) cpQuery.city = city;

  const cp = await CityPrice.find(cpQuery).sort({ onRoadPrice: 1, price: 1 }).limit(1).lean();
  if (cp.length) {
    return { source: 'cityPrice', ...cp[0] };
  }

  return null;
};

/* -------------------------------------------------------------------------- */
/*                        Stock movement / availability                        */
/* -------------------------------------------------------------------------- */

const incrementStock = async (inventoryId, delta = 1) => {
  return Inventory.findByIdAndUpdate(
    inventoryId,
    {
      $inc: { quantity: delta }, // only if you add a numeric quantity field
      update_date: Date.now(),
    },
    { new: true }
  ).lean();
};

/**
 * Toggle stock availability quickly
 */
const setStockAvailability = async (inventoryId, available) => {
  return Inventory.findByIdAndUpdate(
    inventoryId,
    {
      $set: { stockAvailable: !!available, update_date: Date.now() },
    },
    { new: true }
  ).lean();
};

/* -------------------------------------------------------------------------- */
/*                             Aggregations / KPIs                             */
/* -------------------------------------------------------------------------- */

/**
 * Dealer dashboard summary from inventory POV
 */
const dealerInventorySummary = async (dealerId) => {
  const res = await Inventory.aggregate([
    { $match: { dealerId: new ObjectId(dealerId) } },
    {
      $group: {
        _id: '$dealerId',
        totalSkus: { $sum: 1 },
        inStockSkus: {
          $sum: { $cond: [{ $eq: ['$stockAvailable', true] }, 1, 0] },
        },
        minPrice: { $min: '$onRoadPrice' },
        maxPrice: { $max: '$onRoadPrice' },
        cities: { $addToSet: '$city' },
      },
    },
  ]);

  return res[0] || {
    totalSkus: 0,
    inStockSkus: 0,
    minPrice: null,
    maxPrice: null,
    cities: [],
  };
};

const vehicleInventorySummaryAcrossDealers = async (vehicleId) => {
  const res = await Inventory.aggregate([
    { $match: { vehicleId: new ObjectId(vehicleId) } },
    {
      $group: {
        _id: '$vehicleId',
        totalSkus: { $sum: 1 },
        uniqueDealers: { $addToSet: '$dealerId' },
        minPrice: { $min: '$onRoadPrice' },
        maxPrice: { $max: '$onRoadPrice' },
        cities: { $addToSet: '$city' },
      },
    },
    {
      $project: {
        _id: 0,
        vehicleId: '$_id',
        totalSkus: 1,
        dealerCount: { $size: '$uniqueDealers' },
        minPrice: 1,
        maxPrice: 1,
        cities: 1,
      },
    },
  ]);

  return res[0] || {
    vehicleId,
    totalSkus: 0,
    dealerCount: 0,
    minPrice: null,
    maxPrice: null,
    cities: [],
  };
};

/* -------------------------------------------------------------------------- */
/*                          Leads / Analytics (optional)                       */
/* -------------------------------------------------------------------------- */

/**
 * Find leads that were attached to inventories' dealer/variant/vehicle
 * (if you store those references in Lead)
 */
const getLeadsForInventory = async (inventoryId) => {
  const inv = await Inventory.findById(inventoryId).lean();
  if (!inv) return [];
  return Lead.find({
    dealerId: inv.dealerId,
    variantId: inv.variantId, // or vehicleId: inv.vehicleId
  })
    .populate('dealerId vehicleId variantId userId')
    .lean();
};

/* -------------------------------------------------------------------------- */
/*                                  Export                                     */
/* -------------------------------------------------------------------------- */

export const inventoryService = {
  // CRUD
  createInventory,
  bulkUpsertInventories,
  getInventoryById,
  updateInventory,
  deleteInventory,

  // Pagination + filter
  getAllInventories,

  // Dealer / Vehicle / Variant centric
  getDealerInventory,
  getVehicleInventory,
  getVariantInventory,
  groupInventoryByDealerForVehicle,

  // Best price resolvers
  getBestDealerPriceForVariant,
  getBestDealerPriceForVehicle,

  // Stock utils
  incrementStock,
  setStockAvailability,

  // Summaries / KPIs
  dealerInventorySummary,
  vehicleInventorySummaryAcrossDealers,

  // Leads (optional)
  getLeadsForInventory,
};
