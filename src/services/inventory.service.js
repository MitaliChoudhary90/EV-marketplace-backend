// src/services/inventory.service.js
import mongoose from 'mongoose';
const { ObjectId } = mongoose.Types;

import {
  inventory as Inventory,
  dealer as Dealer,
  vehicle as Vehicle,
  variant as Variant,
  brand as Brand,
  offer as Offer,
  cityPrice as CityPrice,
  lead as Lead,
  analytics as Analytics,
} from '../models/index.js';

// Create
const createInventory = async (data) => {
  const inventory = new Inventory(data);
  return await inventory.save();
};

// Get All with Advanced Filtering, Pagination & Sorting
const getInventories = async (filters = {}) => {
  const query = {};

  if (filters.city) query.city = new RegExp(filters.city, 'i');
  if (filters.stockAvailable !== undefined) query.stockAvailable = filters.stockAvailable === 'true';
  if (filters.vehicleId) query.vehicle = new ObjectId(filters.vehicleId);
  if (filters.variantId) query.variant = new ObjectId(filters.variantId);
  if (filters.dealerId) query.dealer = new ObjectId(filters.dealerId);
  if (filters.offerId) query.offer = new ObjectId(filters.offerId);

  const sort = filters.sortBy ? { [filters.sortBy]: filters.order === 'desc' ? -1 : 1 } : {};
  const page = parseInt(filters.page) || 1;
  const limit = parseInt(filters.limit) || 10;
  const skip = (page - 1) * limit;

  const total = await Inventory.countDocuments(query);
  const inventories = await Inventory.find(query)
    .populate('vehicle', 'name')
    .populate('variant', 'name')
    .populate('dealer', 'name')
    .populate('offer', 'title')
    .skip(skip)
    .limit(limit)
    .sort(sort);

  return {
    total,
    page,
    pageSize: inventories.length,
    data: inventories
  };
};

// Get by ID
const getInventoryById = async (id) => {
  return await Inventory.findById(id)
    .populate('vehicle', 'name')
    .populate('variant', 'name')
    .populate('dealer', 'name')
    .populate('offer', 'title');
};

// Update
const updateInventory = async (id, data) => {
  return await Inventory.findByIdAndUpdate(id, data, { new: true });
};

// Delete (Soft delete can be added later if needed)
const deleteInventory = async (id) => {
  return await Inventory.findByIdAndDelete(id);
};

export const inventoryService = {
  createInventory,
  getInventories,
  getInventoryById,
  updateInventory,
  deleteInventory
};