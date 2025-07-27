// src/controllers/admin.controller.js
import  {AdminService} from '../services/admin.service.js';

 const createAdmin = async (req, res) => {
  try {
    const admin = await AdminService.createAdmin(req.body);
    res.status(201).json({ success: true, data: admin });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

 const getAllAdmins = async (req, res) => {
  try {
    const { page, limit, search } = req.query;
    const result = await AdminService.getAllAdmins({ page, limit, search });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const updatePermissions = async (req, res) => {
  try {
    const { dashboardAccess } = req.body;

    if (!Array.isArray(dashboardAccess)) {
      return res.status(400).json({ success: false, message: 'dashboardAccess must be an array of strings.' });
    }

    const updatedAdmin = await AdminService.updateAdminById(req.query.id, {
      dashboardAccess,
    });

    if (!updatedAdmin) {
      return res.status(404).json({ success: false, message: 'Admin not found' });
    }

    res.status(200).json({ success: true, data: updatedAdmin });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};



 const getAdmin = async (req, res) => {
  try {
    const admin = await AdminService.getAdminById(req.params.id);
    if (!admin) return res.status(404).json({ success: false, message: 'Admin not found' });
    res.json({ success: true, data: admin });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

 const updateAdmin = async (req, res) => {
  try {
    const updated = await AdminService.updateAdminById(req.query.id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Admin not found' });
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

 const deleteAdmin = async (req, res) => {
  try {
    const deleted = await AdminService.deleteAdminById(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Admin not found' });
    res.json({ success: true, message: 'Admin deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export  const  AdminController = {
  createAdmin,
  getAllAdmins,
  getAdmin,
  updateAdmin,
  deleteAdmin,
  updatePermissions,



}
