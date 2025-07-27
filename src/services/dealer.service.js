import mongoose from 'mongoose';
const ObjectId = mongoose.Types.ObjectId;

import {
  dealer as Dealer,
  inventory as Inventory,
  offer as Offer,
  lead as Lead,
  analytics as Analytics,
  cityPrice as CityPrice,
  report as Report,
} from '../models/index.js';

// ========== BASIC DEALER MANAGEMENT ==========

const createDealer = async (dealerData) => {
  return await Dealer.create(dealerData);
};

/**
 * Get all dealers with search & pagination
 * @param {Object} queryParams - { page, limit, search }
 */
const getAllDealers = async (queryParams = {}) => {
  const { page = 1, limit = 10, search } = queryParams;
  const skip = (Number(page) - 1) * Number(limit);

  const filter = {};
  if (search) {
    filter.$or = [
      { dealerName: { $regex: search, $options: 'i' } },
      { 'contactInfo.city': { $regex: search, $options: 'i' } },
    ];
  }

  const [data, total] = await Promise.all([
    Dealer.find(filter)
      .populate('brandId', 'name')
      .skip(skip)
      .limit(Number(limit)),
    Dealer.countDocuments(filter),
  ]);

  return {
    data,
    currentPage: Number(page),
    totalPages: Math.ceil(total / limit),
    totalRecords: total,
  };
};

/**
 * Get dealers by brandId with pagination & optional search
 */
const getDealersByBrandId = async (brandId, queryParams = {}) => {
  const { page = 1, limit = 10, search } = queryParams;
  const skip = (Number(page) - 1) * Number(limit);

  const filter = { brandId };
  if (search) {
    filter.$or = [
      { dealerName: { $regex: search, $options: 'i' } },
      { 'contactInfo.city': { $regex: search, $options: 'i' } },
    ];
  }

  const [data, total] = await Promise.all([
    Dealer.find(filter)
      .populate('brandId', 'name')
      .skip(skip)
      .limit(Number(limit)),
    Dealer.countDocuments(filter),
  ]);

  return {
    data,
    currentPage: Number(page),
    totalPages: Math.ceil(total / limit),
    totalRecords: total,
  };
};

const getDealerById = async (id) => {
  return await Dealer.findById(id).populate('brandId', 'name');
};

const updateDealer = async (id, updateData) => {
  return await Dealer.findByIdAndUpdate(id, updateData, { new: true });
};

const deleteDealer = async (id) => {
  return await Dealer.findByIdAndDelete(id);
};

// ========== LOCATION-BASED SEARCH ==========

const findNearbyDealers = async (lng, lat, radiusInKm = 5) => {
  const radiusInMeters = radiusInKm * 1000; // convert km to meters
  return await Dealer.find({
    location: {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [Number(lng), Number(lat)],
        },
        $maxDistance: radiusInMeters,
      },
    },
  }).populate('brandId', 'name');
};

const findNearbyDealersByBrand = async (brandId, lng, lat, radiusInKm = 5) => {
  const radiusInMeters = radiusInKm * 1000;
  return await Dealer.find({
    brandId: new ObjectId(brandId),
    location: {
      $near: {
        $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
        $maxDistance: radiusInMeters,
      },
    },
  }).populate('brandId', 'name');
};

// ========== INVENTORY MANAGEMENT ==========

const getDealerInventory = async (dealerId) => {
  return await Inventory.find({ dealerId }).populate('vehicleId variantId');
};

const addInventoryForDealer = async (dealerId, inventoryData) => {
  return await Inventory.create({ ...inventoryData, dealerId });
};

const updateDealerInventory = async (inventoryId, updateData) => {
  return await Inventory.findByIdAndUpdate(inventoryId, updateData, { new: true });
};

// ========== OFFER MANAGEMENT ==========

const getDealerOffers = async (dealerId) => {
  return await Offer.find({ dealerId });
};

const addOfferForDealer = async (dealerId, offerData) => {
  return await Offer.create({ ...offerData, dealerId });
};

const updateDealerOffer = async (offerId, updateData) => {
  return await Offer.findByIdAndUpdate(offerId, updateData, { new: true });
};

// ========== LEAD MANAGEMENT ==========

const getDealerLeads = async (dealerId) => {
  return await Lead.find({ dealerId }).populate('vehicleId userId');
};

const updateDealerLeadStatus = async (leadId, status) => {
  return await Lead.findByIdAndUpdate(leadId, { status }, { new: true });
};

// ========== PERFORMANCE & ANALYTICS ==========

const getDealerPerformanceMetrics = async (dealerId) => {
  return await Analytics.findOne({ dealerId });
};

const updateDealerPerformanceMetrics = async (dealerId, updateData) => {
  return await Analytics.findOneAndUpdate({ dealerId }, updateData, { upsert: true, new: true });
};

// ========== CITY PRICING ==========

const getDealerCityPrices = async (dealerId, city = null) => {
  const query = { dealerId };
  if (city) query.city = city;
  return await CityPrice.find(query).populate('variantId');
};

const setDealerCityPrice = async (dealerId, cityPriceData) => {
  return await CityPrice.create({ ...cityPriceData, dealerId });
};

// ========== REPORTS & FEEDBACK ==========

const getDealerReports = async (dealerId) => {
  return await Report.find({ dealerId }).populate('userId vehicleId');
};

const addDealerFeedback = async (reportData) => {
  return await Report.create(reportData);
};

// ========== DASHBOARD SUMMARY ==========

const getDealerDashboardSummary = async (dealerId) => {
  const [inventoryCount, offerCount, leadCount, reportCount] = await Promise.all([
    Inventory.countDocuments({ dealerId }),
    Offer.countDocuments({ dealerId }),
    Lead.countDocuments({ dealerId }),
    Report.countDocuments({ dealerId })
  ]);

  return {
    inventoryCount,
    offerCount,
    leadCount,
    reportCount,
  };
};

// ========== EXPORT ==========

export const dealerService = {
  // Basic Management
  createDealer,
  getAllDealers,
  getDealerById,
  updateDealer,
  deleteDealer,
  getDealersByBrandId,

  // Location
  findNearbyDealers,
  findNearbyDealersByBrand,

  // Inventory
  getDealerInventory,
  addInventoryForDealer,
  updateDealerInventory,

  // Offers
  getDealerOffers,
  addOfferForDealer,
  updateDealerOffer,

  // Leads
  getDealerLeads,
  updateDealerLeadStatus,

  // Performance/Analytics
  getDealerPerformanceMetrics,
  updateDealerPerformanceMetrics,

  // City Pricing
  getDealerCityPrices,
  setDealerCityPrice,

  // Reports & Feedback
  getDealerReports,
  addDealerFeedback,

  // Dashboard
  getDealerDashboardSummary,
};
