import { services } from '../services/index.js';

const { inventory: inventoryService } = services;

// ✅ Create a new Inventory record
const createInventory = async (req, res) => {
  try {
    const inventoryData = req.body;
    const inventory = await inventoryService.createInventory(inventoryData);
    res.status(201).json({ success: true, data: inventory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Get all Inventories with filters, pagination, sorting
const getAllInventories = async (req, res) => {
  try {
    const filters = {
      city: req.query.city,
      stockAvailable: req.query.stockAvailable,
      vehicleId: req.query.vehicleId,
      variantId: req.query.variantId,
      dealerId: req.query.dealerId,
      offerId: req.query.offerId,
      sortBy: req.query.sortBy,
      order: req.query.order,
      page: req.query.page,
      limit: req.query.limit,
      stockCount: req.query.stockCount
    };

    const result = await inventoryService.getInventories(filters);
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Get Inventory by ID
const getInventoryById = async (req, res) => {
  try {
    const inventory = await inventoryService.getInventoryById(req.params.id);
    if (!inventory) {
      return res.status(404).json({ success: false, message: 'Inventory not found' });
    }
    res.status(200).json({ success: true, data: inventory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Update Inventory by ID
const updateInventory = async (req, res) => {
  try {
    const updated = await inventoryService.updateInventory(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Inventory not found' });
    }
    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Delete Inventory by ID
const deleteInventory = async (req, res) => {
  try {
    const deleted = await inventoryService.deleteInventory(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Inventory not found' });
    }
    res.status(200).json({ success: true, message: 'Inventory deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Exporting as controller object
export const inventoryController = {
  createInventory,
  getAllInventories,
  getInventoryById,
  updateInventory,
  deleteInventory
};
