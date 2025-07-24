import services from '../services/index.js';

const createDealer = async (req, res, next) => {
  try {
    const dealer = await services.dealer.createDealer(req.body);
    res.status(201).json({ message: 'Dealer created', data: dealer });
  } catch (err) {
    next(err);
  }
};

const getAllDealers = async (req, res, next) => {
  try {
    const dealers = await services.dealer.getAllDealers();
    res.json({ data: dealers });
  } catch (err) {
    next(err);
  }
};

const getDealerById = async (req, res, next) => {
  try {
    const dealer = await services.dealer.getDealerById(req.params.id);
    if (!dealer) return res.status(404).json({ message: 'Dealer not found' });
    res.json({ data: dealer });
  } catch (err) {
    next(err);
  }
};

const updateDealer = async (req, res, next) => {
  try {
    const dealer = await services.dealer.updateDealer(req.params.id, req.body);
    if (!dealer) return res.status(404).json({ message: 'Dealer not found' });
    res.json({ message: 'Dealer updated', data: dealer });
  } catch (err) {
    next(err);
  }
};

const deleteDealer = async (req, res, next) => {
  try {
    const dealer = await services.dealer.deleteDealer(req.params.id);
    if (!dealer) return res.status(404).json({ message: 'Dealer not found' });
    res.json({ message: 'Dealer deleted' });
  } catch (err) {
    next(err);
  }
};

const getDealersByBrandId = async (req, res, next) => {
  try {
    const dealers = await services.dealer.getDealersByBrandId(req.params.brandId);
    res.json({ data: dealers });
  } catch (err) {
    next(err);
  }
};

// ========== INVENTORY ==========

const getDealerInventory = async (req, res, next) => {
  try {
    const inventory = await services.dealer.getDealerInventory(req.params.dealerId);
    res.json({ data: inventory });
  } catch (err) {
    next(err);
  }
};

const addInventoryForDealer = async (req, res, next) => {
  try {
    const newInventory = await services.dealer.addInventoryForDealer(req.params.dealerId, req.body);
    res.status(201).json({ message: 'Inventory added', data: newInventory });
  } catch (err) {
    next(err);
  }
};

const updateDealerInventory = async (req, res, next) => {
  try {
    const inventory = await services.dealer.updateDealerInventory(req.params.inventoryId, req.body);
    res.json({ message: 'Inventory updated', data: inventory });
  } catch (err) {
    next(err);
  }
};

// ========== OFFERS ==========

const getDealerOffers = async (req, res, next) => {
  try {
    const offers = await services.dealer.getDealerOffers(req.params.dealerId);
    res.json({ data: offers });
  } catch (err) {
    next(err);
  }
};

const addOfferForDealer = async (req, res, next) => {
  try {
    const offer = await services.dealer.addOfferForDealer(req.params.dealerId, req.body);
    res.status(201).json({ message: 'Offer added', data: offer });
  } catch (err) {
    next(err);
  }
};

const updateDealerOffer = async (req, res, next) => {
  try {
    const updatedOffer = await services.dealer.updateDealerOffer(req.params.offerId, req.body);
    res.json({ message: 'Offer updated', data: updatedOffer });
  } catch (err) {
    next(err);
  }
};

// ========== LEADS ==========

const getDealerLeads = async (req, res, next) => {
  try {
    const leads = await services.dealer.getDealerLeads(req.params.dealerId);
    res.json({ data: leads });
  } catch (err) {
    next(err);
  }
};

const updateDealerLeadStatus = async (req, res, next) => {
  try {
    const lead = await services.dealer.updateDealerLeadStatus(req.params.leadId, req.body.status);
    res.json({ message: 'Lead status updated', data: lead });
  } catch (err) {
    next(err);
  }
};

// ========== PERFORMANCE ==========

const getDealerPerformanceMetrics = async (req, res, next) => {
  try {
    const metrics = await services.dealer.getDealerPerformanceMetrics(req.params.dealerId);
    res.json({ data: metrics });
  } catch (err) {
    next(err);
  }
};

const updateDealerPerformanceMetrics = async (req, res, next) => {
  try {
    const updatedMetrics = await services.dealer.updateDealerPerformanceMetrics(
      req.params.dealerId,
      req.body
    );
    res.json({ message: 'Performance metrics updated', data: updatedMetrics });
  } catch (err) {
    next(err);
  }
};

// ========== CITY PRICING ==========

const getDealerCityPrices = async (req, res, next) => {
  try {
    const prices = await services.dealer.getDealerCityPrices(req.params.dealerId, req.query.city);
    res.json({ data: prices });
  } catch (err) {
    next(err);
  }
};

const setDealerCityPrice = async (req, res, next) => {
  try {
    const price = await services.dealer.setDealerCityPrice(req.params.dealerId, req.body);
    res.status(201).json({ message: 'City price set', data: price });
  } catch (err) {
    next(err);
  }
};

// ========== REPORTS ==========

const getDealerReports = async (req, res, next) => {
  try {
    const reports = await services.dealer.getDealerReports(req.params.dealerId);
    res.json({ data: reports });
  } catch (err) {
    next(err);
  }
};

const addDealerFeedback = async (req, res, next) => {
  try {
    const feedback = await services.dealer.addDealerFeedback(req.body);
    res.status(201).json({ message: 'Feedback submitted', data: feedback });
  } catch (err) {
    next(err);
  }
};

// ========== DASHBOARD SUMMARY ==========

const getDealerDashboardSummary = async (req, res, next) => {
  try {
    const summary = await services.dealer.getDealerDashboardSummary(req.params.dealerId);
    res.json({ data: summary });
  } catch (err) {
    next(err);
  }
};

export const dealerController = {
  createDealer,
  getAllDealers,
  getDealerById,
  updateDealer,
  deleteDealer,
  getDealersByBrandId,

  getDealerInventory,
  addInventoryForDealer,
  updateDealerInventory,

  getDealerOffers,
  addOfferForDealer,
  updateDealerOffer,

  getDealerLeads,
  updateDealerLeadStatus,

  getDealerPerformanceMetrics,
  updateDealerPerformanceMetrics,

  getDealerCityPrices,
  setDealerCityPrice,

  getDealerReports,
  addDealerFeedback,

  getDealerDashboardSummary,
};
