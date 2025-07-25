// src/services/brand.service.js
import Brand from '../models/brand.model.js';

const createBrand = async (brandData) => {
  const existingBrand = await Brand.findOne({ name: brandData.name });
  if (existingBrand) {
    throw new Error('Brand already exists');
  }

  const newBrand = new Brand(brandData);
  return await newBrand.save();
};

const getAllBrands = async () => {
  return await Brand.find();
};

const getBrandById = async (id) => {
  return await Brand.findById(id);
};

const updateBrandById = async (id, updateData) => {
  updateData.update_date = Date.now();
  return await Brand.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });
};

const deleteBrandById = async (id) => {
  return await Brand.findByIdAndDelete(id);
};

export const BrandService = {
  createBrand,
  getAllBrands,
  getBrandById,
  updateBrandById,
  deleteBrandById,
};
