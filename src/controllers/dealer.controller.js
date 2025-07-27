// src/controllers/dealer.controller.js
import services from '../services/index.js';

const { dealer: dealerService } = services;

/* ----------------------------- small helpers ----------------------------- */
const n = (v, d) => (v === undefined || v === null || v === '' ? d : Number(v));

/* ============================== BASIC CRUD =============================== */

const createDealer = async (req, res, next) => {
  try {
    const dealer = await dealerService.createDealer(req.body);
    res.status(201).json({ success: true, message: 'Dealer created', data: dealer });
  } catch (err) {
    next(err);
  }
};

const getAllDealers = async (req, res, next) => {
  try {
    const { page, limit, search } = req.query;
    const result = await dealerService.getAllDealers({
      page: n(page, 1),
      limit: n(limit, 10),
      search,
    });
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};

const getDealerById = async (req, res, next) => {
  try {
    const dealer = await dealerService.getDealerById(req.params.id);
    if (!dealer) return res.status(404).json({ success: false, message: 'Dealer not found' });
    res.json({ success: true, data: dealer });
  } catch (err) {
    next(err);
  }
};

const updateDealer = async (req, res, next) => {
  try {
    const dealer = await dealerService.updateDealer(req.params.id, req.body);
    if (!dealer) return res.status(404).json({ success: false, message: 'Dealer not found' });
    res.json({ success: true, message: 'Dealer updated', data: dealer });
  } catch (err) {
    next(err);
  }
};

const deleteDealer = async (req, res, next) => {
  try {
    const dealer = await dealerService.deleteDealer(req.params.id);
    if (!dealer) return res.status(404).json({ success: false, message: 'Dealer not found' });
    res.json({ success: true, message: 'Dealer deleted' });
  } catch (err) {
    next(err);
  }
};

const getDealersByBrandId = async (req, res, next) => {
  try {
    const { page, limit, search } = req.query;
    const result = await dealerService.getDealersByBrandId(req.params.brandId, {
      page: n(page, 1),
      limit: n(limit, 10),
      search,
    });
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};

/* ============================== LOCATION ================================ */

const findNearbyDealers = async (req, res, next) => {
  try {
    const { lng, lat, radius = 5 } = req.query;
    if (lng == null || lat == null) {
      return res
        .status(400)
        .json({ success: false, message: 'lng and lat are required query params' });
    }
    const dealers = await dealerService.findNearbyDealers(Number(lng), Number(lat), Number(radius));
    res.json({ success: true, data: dealers });
  } catch (err) {
    next(err);
  }
};

const findNearbyDealersByBrand = async (req, res, next) => {
  try {
    const { lng, lat, radius = 5 } = req.query;
    const { brandId } = req.params;
    if (lng == null || lat == null) {
      return res
        .status(400)
        .json({ success: false, message: 'lng and lat are required query params' });
    }
    const dealers = await dealerService.findNearbyDealersByBrand(
      brandId,
      Number(lng),
      Number(lat),
      Number(radius)
    );
    res.json({ success: true, data: dealers });
  } catch (err) {
    next(err);
  }
};

/* ============================== INVENTORY =============================== */

const getDealerInventory = async (req, res, next) => {
  try {
    const inventory = await dealerService.getDealerInventory(req.params.dealerId);
    res.json({ success: true, data: inventory });
  } catch (err) {
    next(err);
  }
};

const addInventoryForDealer = async (req, res, next) => {
  try {
    const newInventory = await dealerService.addInventoryForDealer(req.params.dealerId, req.body);
    res.status(201).json({ success: true, message: 'Inventory added', data: newInventory });
  } catch (err) {
    next(err);
  }
};

const updateDealerInventory = async (req, res, next) => {
  try {
    const inventory = await dealerService.updateDealerInventory(req.params.inventoryId, req.body);
    res.json({ success: true, message: 'Inventory updated', data: inventory });
  } catch (err) {
    next(err);
  }
};

/* ================================ OFFERS ================================ */

const getDealerOffers = async (req, res, next) => {
  try {
    const offers = await dealerService.getDealerOffers(req.params.dealerId);
    res.json({ success: true, data: offers });
  } catch (err) {
    next(err);
  }
};

const addOfferForDealer = async (req, res, next) => {
  try {
    const offer = await dealerService.addOfferForDealer(req.params.dealerId, req.body);
    res.status(201).json({ success: true, message: 'Offer added', data: offer });
  } catch (err) {
    next(err);
  }
};

const updateDealerOffer = async (req, res, next) => {
  try {
    const updatedOffer = await dealerService.updateDealerOffer(req.params.offerId, req.body);
    res.json({ success: true, message: 'Offer updated', data: updatedOffer });
  } catch (err) {
    next(err);
  }
};

/* ================================= LEADS ================================ */

const getDealerLeads = async (req, res, next) => {
  try {
    const leads = await dealerService.getDealerLeads(req.params.dealerId);
    res.json({ success: true, data: leads });
  } catch (err) {
    next(err);
  }
};

const updateDealerLeadStatus = async (req, res, next) => {
  try {
    const lead = await dealerService.updateDealerLeadStatus(req.params.leadId, req.body.status);
    res.json({ success: true, message: 'Lead status updated', data: lead });
  } catch (err) {
    next(err);
  }
};

/* ============================ PERFORMANCE/ANALYTICS ====================== */

const getDealerPerformanceMetrics = async (req, res, next) => {
  try {
    const metrics = await dealerService.getDealerPerformanceMetrics(req.params.dealerId);
    res.json({ success: true, data: metrics });
  } catch (err) {
    next(err);
  }
};

const updateDealerPerformanceMetrics = async (req, res, next) => {
  try {
    const updatedMetrics = await dealerService.updateDealerPerformanceMetrics(
      req.params.dealerId,
      req.body
    );
    res.json({ success: true, message: 'Performance metrics updated', data: updatedMetrics });
  } catch (err) {
    next(err);
  }
};

/* =============================== CITY PRICING =========================== */

const getDealerCityPrices = async (req, res, next) => {
  try {
    const prices = await dealerService.getDealerCityPrices(req.params.dealerId, req.query.city);
    res.json({ success: true, data: prices });
  } catch (err) {
    next(err);
  }
};

const setDealerCityPrice = async (req, res, next) => {
  try {
    const price = await dealerService.setDealerCityPrice(req.params.dealerId, req.body);
    res.status(201).json({ success: true, message: 'City price set', data: price });
  } catch (err) {
    next(err);
  }
};

/* ============================== REPORTS / FEEDBACK ====================== */

const getDealerReports = async (req, res, next) => {
  try {
    const reports = await dealerService.getDealerReports(req.params.dealerId);
    res.json({ success: true, data: reports });
  } catch (err) {
    next(err);
  }
};

const addDealerFeedback = async (req, res, next) => {
  try {
    const feedback = await dealerService.addDealerFeedback(req.body);
    res.status(201).json({ success: true, message: 'Feedback submitted', data: feedback });
  } catch (err) {
    next(err);
  }
};

/* =============================== DASHBOARD ============================== */

const getDealerDashboardSummary = async (req, res, next) => {
  try {
    const summary = await dealerService.getDealerDashboardSummary(req.params.dealerId);
    res.json({ success: true, data: summary });
  } catch (err) {
    next(err);
  }
};

export const dealerController = {
  // CRUD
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

  // Performance / Analytics
  getDealerPerformanceMetrics,
  updateDealerPerformanceMetrics,

  // City Pricing
  getDealerCityPrices,
  setDealerCityPrice,

  // Reports / Feedback
  getDealerReports,
  addDealerFeedback,

  // Dashboard
  getDealerDashboardSummary,
};

export default dealerController;
