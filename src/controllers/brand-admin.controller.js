// src/controllers/brand.controller.js
import { BrandService } from '../services/brand.service.js';

export const createBrand = async (req, res) => {
  try {
    const brand = await BrandService.createBrand(req.body);
    res.status(201).json({ success: true, message: 'Brand created', data: brand });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getAllBrands = async (req, res) => {
  try {
    const brands = await BrandService.getAllBrands();
    res.json({ success: true, data: brands });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getBrandById = async (req, res) => {
  try {
    const brand = await BrandService.getBrandById(req.params.id);
    if (!brand) {
      return res.status(404).json({ success: false, message: 'Brand not found' });
    }
    res.json({ success: true, data: brand });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateBrandById = async (req, res) => {
  try {
    const updatedBrand = await BrandService.updateBrandById(req.params.id, req.body);
    if (!updatedBrand) {
      return res.status(404).json({ success: false, message: 'Brand not found' });
    }
    res.json({ success: true, message: 'Brand updated', data: updatedBrand });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteBrandById = async (req, res) => {
  try {
    const deletedBrand = await BrandService.deleteBrandById(req.params.id);
    if (!deletedBrand) {
      return res.status(404).json({ success: false, message: 'Brand not found' });
    }
    res.json({ success: true, message: 'Brand deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
