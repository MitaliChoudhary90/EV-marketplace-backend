import mongoose from 'mongoose';
const ObjectId = mongoose.Types.ObjectId;

import {
  vehicle as Vehicle,
  dealer as Dealer,
  inventory as Inventory,
  offer as Offer,
  lead as Lead,
  analytics as Analytics,
  cityPrice as CityPrice,
  report as Report
} from '../models/index.js';

// Create
// Create
const createVehicle = async (data, images = []) => {
  const vehicle = new Vehicle({
    ...data,
    images, // attach the images array
  });
  return await vehicle.save();
};


// Get All with filters, pagination, sorting
const getAllVehicles = async ({
  page = 1,
  limit = 10,
  sortBy = 'insert_date',
  sortOrder = 'desc',
  search = '',
  filters = {}
}) => {
  const skip = (page - 1) * limit;
  const query = {
    isDeleted: false,
    ...filters
  };

  if (search) {
    query.$text = { $search: search };
  }

  const sortOptions = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  const vehicles = await Vehicle.find(query)
    .populate('brandId', 'name logo')
    .sort(sortOptions)
    .skip(skip)
    .limit(Number(limit));

  const total = await Vehicle.countDocuments(query);

  return {
    data: vehicles,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / limit)
  };
};

// Get by ID
const getVehicleById = async (id) => {
  return await Vehicle.findById(id)
    .populate('brandId', 'name logo')
    .populate({
      path: 'variants',
      select: '-__v'
    });
};

// Update
const updateVehicle = async (id, updateData = {}, images = null) => {
  const vehicle = await Vehicle.findById(id);
  if (!vehicle) {
    throw new Error('Vehicle not found');
  }

  // Update only if fields are present
  if (updateData.name) vehicle.name = updateData.name;
  if (updateData.bodyType) vehicle.bodyType = updateData.bodyType;

  // If new images are uploaded, replace old ones
  if (images && images.length > 0) {
    vehicle.images = images;
  }

  vehicle.update_date = Date.now();

  return await vehicle.save();
};




// Delete (Soft Delete)
const deleteVehicle = async (id) => {
  return await Vehicle.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
};

export const vehicleService = {
  createVehicle,
  getAllVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle
};
