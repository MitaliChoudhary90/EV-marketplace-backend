// src/services/cityPrice.service.js

import { cityPrice as CityPrice, variant as Variant } from '../models/index.js';
import mongoose from 'mongoose';
const { ObjectId } = mongoose.Types;

/* ------------------------ CREATE ------------------------ */
const createCityPrice = async (data) => {
  const cityPrice = new CityPrice(data);
  return await cityPrice.save();
};

/* ------------------------ GET ALL ------------------------ */
const getCityPrices = async (filters = {}) => {
  const query = {};

  if (filters.city) {
    query.city = new RegExp(filters.city, 'i');
  }

  if (filters.variantId && ObjectId.isValid(filters.variantId)) {
    query.variantId = ObjectId(filters.variantId);
  }

  if (filters.minPrice || filters.maxPrice) {
    query.onRoadPrice = {};
    if (filters.minPrice) query.onRoadPrice.$gte = Number(filters.minPrice);
    if (filters.maxPrice) query.onRoadPrice.$lte = Number(filters.maxPrice);
  }

  const sort = filters.sortBy ? { [filters.sortBy]: filters.order === 'desc' ? -1 : 1 } : { insert_date: -1 };
  const page = parseInt(filters.page) || 1;
  const limit = parseInt(filters.limit) || 10;
  const skip = (page - 1) * limit;

  const total = await CityPrice.countDocuments(query);

  const data = await CityPrice.find(query)
    .populate('variantId', 'name')
    .sort(sort)
    .skip(skip)
    .limit(limit);

  return {
    total,
    page,
    pageSize: data.length,
    data
  };
};

/* ------------------------ GET BY ID ------------------------ */
const getCityPriceById = async (id) => {
  if (!ObjectId.isValid(id)) return null;
  return await CityPrice.findById(id).populate('variantId', 'name');
};

/* ------------------------ UPDATE ------------------------ */
const updateCityPrice = async (id, data) => {
  const cityPrice = await CityPrice.findById(id);
  if (!cityPrice) return null;

  if (data.city) cityPrice.city = data.city;
  if (data.exShowroomPrice) cityPrice.exShowroomPrice = data.exShowroomPrice;
  if (data.rtoCharges) cityPrice.rtoCharges = data.rtoCharges;
  if (data.insuranceCharges) cityPrice.insuranceCharges = data.insuranceCharges;

  await cityPrice.save(); // 🔴 Don't forget this

  return cityPrice;
};

/* ------------------------ DELETE ------------------------ */
const deleteCityPrice = async (id) => {
  if (!ObjectId.isValid(id)) return null;
  return await CityPrice.findByIdAndDelete(id);
};

export const cityPriceService = {
  createCityPrice,
  getCityPrices,
  getCityPriceById,
  updateCityPrice,
  deleteCityPrice
};
