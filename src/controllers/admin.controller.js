// src/controllers/admin.controller.js
import * as AdminService from '../services/admin.service.js';

export const createAdmin = async (req, res) => {
  try {
    const admin = await AdminService.createAdmin(req.body);
    res.status(201).json({ success: true, data: admin });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getAdmins = async (req, res) => {
  try {
    const admins = await AdminService.getAllAdmins();
    res.json({ success: true, data: admins });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAdmin = async (req, res) => {
  try {
    const admin = await AdminService.getAdminById(req.params.id);
    if (!admin) return res.status(404).json({ success: false, message: 'Admin not found' });
    res.json({ success: true, data: admin });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateAdmin = async (req, res) => {
  try {
    const updated = await AdminService.updateAdminById(req.params.id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Admin not found' });
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteAdmin = async (req, res) => {
  try {
    const deleted = await AdminService.deleteAdminById(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Admin not found' });
    res.json({ success: true, message: 'Admin deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
