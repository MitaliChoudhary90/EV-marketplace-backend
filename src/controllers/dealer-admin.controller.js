import { DealerAdminService } from '../services/dealer-admin.service.js';

/**
 * Create a new dealer admin
 */
export const createDealerAdmin = async (req, res) => {
  try {
    const dealer = await DealerAdminService.createDealerAdmin(req.body);
    res.status(201).json({ success: true, data: dealer });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * Get all dealer admins
 */
export const getAllDealerAdmins = async (req, res) => {
  try {
    const dealers = await DealerAdminService.getAllDealerAdmins();
    res.status(200).json({ success: true, data: dealers });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch dealers' });
  }
};

/**
 * Get a single dealer admin by ID
 */
export const getDealerAdminById = async (req, res) => {
  try {
    const dealer = await DealerAdminService.getDealerAdminById(req.params.id);
    res.status(200).json({ success: true, data: dealer });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
};

/**
 * Update a dealer admin by ID
 */
export const updateDealerAdmin = async (req, res) => {
  try {
    const dealer = await DealerAdminService.updateDealerAdmin(req.params.id, req.body);
    res.status(200).json({ success: true, data: dealer });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * Delete a dealer admin by ID
 */
export const deleteDealerAdmin = async (req, res) => {
  try {
    const result = await DealerAdminService.deleteDealerAdmin(req.params.id);
    res.status(200).json({ success: true, message: 'Dealer admin deleted', data: result });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
};
