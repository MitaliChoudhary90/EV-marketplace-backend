import  services  from '../services/index.js';

/* -------------------------------------------------------------------------- */
/*                                   CRUD                                     */
/* -------------------------------------------------------------------------- */

const createInventory = async (req, res, next) => {
  try {
    const inventory = await services.inventory.createInventory(req.body);
    res.status(201).json({
      success: true,
      message: 'Inventory record created',
      data: inventory,
    });
  } catch (err) {
    next(err);
  }
};

const bulkUpsertInventories = async (req, res, next) => {
  try {
    const { rows } = req.body; // array of inventories
    const result = await services.inventory.bulkUpsertInventories(rows);
    res.status(200).json({ success: true, message: 'Bulk upsert completed', data: result });
  } catch (err) {
    next(err);
  }
};

const getInventoryById = async (req, res, next) => {
  try {
    const inventory = await services.inventory.getInventoryById(req.params.id);
    if (!inventory) {
      return res.status(404).json({ success: false, message: 'Inventory not found' });
    }
    res.status(200).json({ success: true, data: inventory });
  } catch (err) {
    next(err);
  }
};

const updateInventory = async (req, res, next) => {
  try {
    const inventory = await services.inventory.updateInventory(req.params.id, req.body);
    if (!inventory) {
      return res.status(404).json({ success: false, message: 'Inventory not found' });
    }
    res.status(200).json({ success: true, message: 'Inventory updated', data: inventory });
  } catch (err) {
    next(err);
  }
};

const deleteInventory = async (req, res, next) => {
  try {
    const inventory = await services.inventory.deleteInventory(req.params.id);
    if (!inventory) {
      return res.status(404).json({ success: false, message: 'Inventory not found' });
    }
    res.status(200).json({ success: true, message: 'Inventory deleted' });
  } catch (err) {
    next(err);
  }
};

/* -------------------------------------------------------------------------- */
/*                     Pagination + Filter (getAllInventories)                */
/* -------------------------------------------------------------------------- */

const getAllInventories = async (req, res, next) => {
  try {
    const data = await services.inventory.getAllInventories(req.query);
    res.status(200).json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
};

/* -------------------------------------------------------------------------- */
/*                          Dealer / Vehicle / Variant                        */
/* -------------------------------------------------------------------------- */

const getDealerInventory = async (req, res, next) => {
  try {
    const data = await services.inventory.getDealerInventory(req.params.dealerId, req.query);
    res.status(200).json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
};

const getVehicleInventory = async (req, res, next) => {
  try {
    const data = await services.inventory.getVehicleInventory(req.params.vehicleId, req.query);
    res.status(200).json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
};

const getVariantInventory = async (req, res, next) => {
  try {
    const data = await services.inventory.getVariantInventory(req.params.variantId, req.query);
    res.status(200).json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
};

const groupInventoryByDealerForVehicle = async (req, res, next) => {
  try {
    const data = await services.inventory.groupInventoryByDealerForVehicle(
      req.params.vehicleId,
      req.query.city || null
    );
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

/* -------------------------------------------------------------------------- */
/*                        Best Price / Cheapest Resolver                      */
/* -------------------------------------------------------------------------- */

const getBestDealerPriceForVariant = async (req, res, next) => {
  try {
    const data = await services.inventory.getBestDealerPriceForVariant(
      req.params.variantId,
      req.query.city || null
    );
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getBestDealerPriceForVehicle = async (req, res, next) => {
  try {
    const data = await services.inventory.getBestDealerPriceForVehicle(
      req.params.vehicleId,
      req.query.city || null
    );
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

/* -------------------------------------------------------------------------- */
/*                             Stock Management                               */
/* -------------------------------------------------------------------------- */

const incrementStock = async (req, res, next) => {
  try {
    const { delta } = req.body;
    const data = await services.inventory.incrementStock(req.params.inventoryId, delta || 1);
    res.status(200).json({ success: true, message: 'Stock incremented', data });
  } catch (err) {
    next(err);
  }
};

const setStockAvailability = async (req, res, next) => {
  try {
    const { available } = req.body;
    const data = await services.inventory.setStockAvailability(
      req.params.inventoryId,
      available
    );
    res.status(200).json({ success: true, message: 'Stock availability updated', data });
  } catch (err) {
    next(err);
  }
};

/* -------------------------------------------------------------------------- */
/*                            KPIs / Summaries                                */
/* -------------------------------------------------------------------------- */

const dealerInventorySummary = async (req, res, next) => {
  try {
    const data = await services.inventory.dealerInventorySummary(req.params.dealerId);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const vehicleInventorySummaryAcrossDealers = async (req, res, next) => {
  try {
    const data = await services.inventory.vehicleInventorySummaryAcrossDealers(
      req.params.vehicleId
    );
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

/* -------------------------------------------------------------------------- */
/*                              Leads for Inventory                           */
/* -------------------------------------------------------------------------- */

const getLeadsForInventory = async (req, res, next) => {
  try {
    const data = await services.inventory.getLeadsForInventory(req.params.inventoryId);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

/* -------------------------------------------------------------------------- */
/*                                  EXPORT                                    */
/* -------------------------------------------------------------------------- */

export const inventoryController = {
  // CRUD
  createInventory,
  bulkUpsertInventories,
  getInventoryById,
  updateInventory,
  deleteInventory,
  getAllInventories,

  // Dealer/Vehicle/Variant
  getDealerInventory,
  getVehicleInventory,
  getVariantInventory,
  groupInventoryByDealerForVehicle,

  // Best price
  getBestDealerPriceForVariant,
  getBestDealerPriceForVehicle,

  // Stock
  incrementStock,
  setStockAvailability,

  // KPIs
  dealerInventorySummary,
  vehicleInventorySummaryAcrossDealers,

  // Leads
  getLeadsForInventory,
};
