// src/controllers/brand.controller.js
import jwt from 'jsonwebtoken';
import services from '../services/index.js';
import brandAminSchemas from '../models/brand-admin.model.js';

// ✅ Create a new brand
const createBrand = async (req, res) => {
  try {
    const brandData = {
      ...req.body,
      createdBy: req.user?._id || null,
      insert_date: Date.now(),
    };

    const brand = await services.brandAdmin.createBrand(brandData);

    res.status(201).json({
      success: true,
      message: 'brandAminSchemas created successfully',
      data: brand,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'brandAminSchemas creation failed',
    });
  }
};

// ✅ brandAminSchemas Login
const loginBrand = async (req, res) => {
  try {
    const result = await services.brandAdmin.loginAdminBrand(req, res);
    return result; // The service handles the response
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Login failed',
    });
  }
};
// ✅ Get all brands
const getAllBrands = async (req, res) => {
  try {
    const search = req.query.search || '';
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.max(parseInt(req.query.limit) || 10, 1);

    const { data, totalItems, currentPage, pageSize } = await services.brandAdmin.getAllBrands({ search, page, limit });

res.status(200).json({
  success: true,
  message: 'Brands fetched successfully',
  result: {
    data,
    total: totalItems,
    page: currentPage,
    limit: pageSize,
  },
});
  } catch (error) {
    console.error('[getAllBrands]', error); // Optional
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch brands',
    });
  }
};



// ✅ Get a brand by ID
const getBrandById = async (req, res) => {
  try {
    const brand = await services.brandAdmin.getBrandById(req.params.id);

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: 'brandAminSchemas not found',
      });
    }

    res.status(200).json({
      success: true,
      data: brand,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch brand',
    });
  }
};

// ✅ Update a brand
const updateBrandById = async (req, res) => {
  try {
    const updateData = {
      ...req.body,
      updatedBy: req.user?._id || null,
      update_date: Date.now(),
    };

    const updatedBrand = await services.brandAdmin.updateBrandById(req.params.id, updateData);

    if (!updatedBrand) {
      return res.status(404).json({
        success: false,
        message: 'brandAminSchemas not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'brandAminSchemas updated successfully',
      data: updatedBrand,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'brandAminSchemas update failed',
    });
  }
};

// ✅ Delete a brand
const deleteBrandById = async (req, res) => {
  try {
    const deletedBrand = await services.brandAdmin.deleteBrandById(req.params.id);

    if (!deletedBrand) {
      return res.status(404).json({
        success: false,
        message: 'brandAminSchemas not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'brandAminSchemas deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'brandAminSchemas deletion failed',
    });
  }
};

export const BrandAdminController = {
  createBrand,
  loginBrand,
  getAllBrands,
  getBrandById,
  updateBrandById,
  deleteBrandById,
};
