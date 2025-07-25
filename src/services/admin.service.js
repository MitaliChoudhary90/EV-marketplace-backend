import Admin from '../models/admin.model.js';

 const createAdmin = async (adminData) => {
  const newAdmin = new Admin(adminData);
  return await newAdmin.save();
};

 const getAllAdmins = async () => {
  return await Admin.find().select('-password');
};

 const getAdminById = async (id) => {
  return await Admin.findById(id).select('-password');
};

 const updateAdminById = async (id, updateData) => {
  updateData.update_date = Date.now();
  return await Admin.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  }).select('-password');
};

 const deleteAdminById = async (id) => {
  return await Admin.findByIdAndDelete(id);
};

 const getAdminByEmail = async (email) => {
  return await Admin.findOne({ email }).select('+password');
};

export const AdminService = {
  createAdmin,
  getAllAdmins,
  getAdminById,         
  updateAdminById,
  deleteAdminById,
  getAdminByEmail,   
};         
