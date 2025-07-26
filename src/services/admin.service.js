// src/services/admin.service.js

import Admin from '../models/admin.model.js';

const createAdmin = async (adminData) => {
  const existingAdmin = await Admin.findOne({ email: adminData.email });
  if (existingAdmin) {
    throw new Error('Admin with this email already exists.');
  }

  const newAdmin = new Admin(adminData);
  return await newAdmin.save();
};
const getAllAdmins = async ({ page = 1, limit = 10, search = '' }) => {
  const query = {};

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } }
    ];
  }

  const skip = (page - 1) * limit;

  const [admins, total] = await Promise.all([
    Admin.find(query)
      .select('-password')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ insert_date: -1 }),
    Admin.countDocuments(query),
  ]);

  if (!admins || admins.length === 0) {
    throw new Error('No admins found.');
  }

  return {
    total,
    page: parseInt(page),
    limit: parseInt(limit),
    admins,
    totalPages: Math.ceil(total / limit),
  };
};


const getAdminById = async (id) => {
  const admin = await Admin.findById(id).select('-password');
  if (!admin) {
    throw new Error('Admin not found.');
  }
  return admin;
};

const updateAdminById = async (id, updateData) => {
  const existingAdmin = await Admin.findById(id);
  if (!existingAdmin) {
    throw new Error('Admin not found.');
  }

  // Prevent email duplication if email is being updated
  if (updateData.email && updateData.email !== existingAdmin.email) {
    const duplicate = await Admin.findOne({ email: updateData.email });
    if (duplicate) {
      throw new Error('Another admin with this email already exists.');
    }
  }

  updateData.updatedAt = new Date();

  const updatedAdmin = await Admin.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  }).select('-password');

  if (!updatedAdmin) {
    throw new Error('Failed to update admin.');
  }

  return updatedAdmin;
};

const deleteAdminById = async (id) => {
  const admin = await Admin.findById(id);
  if (!admin) {
    throw new Error('Admin not found.');
  }

  const deleted = await Admin.findByIdAndDelete(id);
  if (!deleted) {
    throw new Error('Failed to delete admin.');
  }

  return deleted;
};

const getAdminByEmail = async (email) => {
  const admin = await Admin.findOne({ email }).select('+password');
  if (!admin) {
    throw new Error('Admin with this email not found.');
  }
  return admin;
};

export const AdminService = {
  createAdmin,
  getAllAdmins,
  getAdminById,
  updateAdminById,
  deleteAdminById,
  getAdminByEmail,
};
