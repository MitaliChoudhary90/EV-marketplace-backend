// cityPrice.service.js
// src/services/cityPrice.service.js
import { cityPrice as CityPrice, variant as Variant } from '../models/index.js';
import mongoose from 'mongoose';
const { ObjectId } = mongoose.Types;

const createCityPrice = async (data) => {
  const cityPrice = new CityPrice(data);
  return await cityPrice.save();
};

const getCityPrices = async (filters = {}) => {
  const query = {};
  if (filters.city) query.city = new RegExp(filters.city, 'i');
  if (filters.variantId) query.variantId = ObjectId(filters.variantId);

  const sort = filters.sortBy ? { [filters.sortBy]: filters.order === 'desc' ? -1 : 1 } : {};
  const page = parseInt(filters.page) || 1;
  const limit = parseInt(filters.limit) || 10;
  const skip = (page - 1) * limit;

  const total = await CityPrice.countDocuments(query);
  const data = await CityPrice.find(query)
    .populate('variantId', 'name')
    .skip(skip)
    .limit(limit)
    .sort(sort);

  return { total, page, pageSize: data.length, data };
};

const getCityPriceById = async (id) => {
  return await CityPrice.findById(id).populate('variantId', 'name');
};

const updateCityPrice = async (id, data) => {
  return await CityPrice.findByIdAndUpdate(id, data, { new: true });
};

const deleteCityPrice = async (id) => {
  return await CityPrice.findByIdAndDelete(id);
};

export const cityPriceService = {
  createCityPrice,
  getCityPrices,
  getCityPriceById,
  updateCityPrice,
  deleteCityPrice
};
