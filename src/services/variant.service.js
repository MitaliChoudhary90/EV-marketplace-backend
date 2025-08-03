import mongoose from 'mongoose';
const { ObjectId } = mongoose.Types;

import {
  variant as Variant,
  vehicle as Vehicle,
} from '../models/index.js';

// ✅ Create Variant
const createVariant = async (data, files = []) => {
  if (!data.vehicleId) {
    throw new Error('vehicleId is required to create a variant');
  }

  const vehicleExists = await Vehicle.exists({ _id: data.vehicleId });
  if (!vehicleExists) {
    throw new Error('Invalid vehicleId: Vehicle not found');
  }

  // Destructure to ignore price/cityPrices if sent mistakenly
  const { price, cityPrices, ...safeData } = data;

  if (files && files.length > 0) {
    safeData.media = files.map((file) => ({
      url: `/uploads/variants/${file.filename}`,
      isPrimary: false,
    }));
  }

  const variant = new Variant(safeData);
  return await variant.save();
};

// ✅ Get All Variants with full filters, pagination, sorting
const getVariants = async (filters = {}) => {
  const query = { isDeleted: false };

  if (filters.vehicleId) query.vehicleId = filters.vehicleId;
  if (filters.name) query.name = new RegExp(filters.name, 'i');
  if (filters.fuelType) query.fuelType = filters.fuelType;
  if (filters.transmission) query.transmission = filters.transmission;
  if (filters.drivetrain) query.drivetrain = filters.drivetrain;
  if (filters.seatingCapacity) query.seatingCapacity = parseInt(filters.seatingCapacity);
  if (filters.numberOfDoors) query.numberOfDoors = parseInt(filters.numberOfDoors);

  // Engine Specs
  if (filters.engineType) query['engineSpecs.engineType'] = filters.engineType;
  if (filters.displacement) query['engineSpecs.displacement'] = filters.displacement;
  if (filters.maxPower) query['engineSpecs.maxPower'] = filters.maxPower;
  if (filters.maxTorque) query['engineSpecs.maxTorque'] = filters.maxTorque;

  // EV Specs
  if (filters.batteryCapacity) query['evSpecs.batteryCapacity'] = filters.batteryCapacity;
  if (filters.chargingTime) query['evSpecs.chargingTime'] = filters.chargingTime;
  if (filters.fastChargingTime) query['evSpecs.fastChargingTime'] = filters.fastChargingTime;
  if (filters.range) query['evSpecs.range'] = filters.range;

  // Performance
  if (filters.topSpeed) query['performance.topSpeed'] = filters.topSpeed;
  if (filters.acceleration) query['performance.acceleration'] = filters.acceleration;
  if (filters.mileage) query['performance.mileage'] = filters.mileage;

  // Dimensions
  if (filters.length) query['dimensions.length'] = filters.length;
  if (filters.width) query['dimensions.width'] = filters.width;
  if (filters.height) query['dimensions.height'] = filters.height;
  if (filters.bootSpace) query['dimensions.bootSpace'] = filters.bootSpace;

  // Pagination & Sorting
  const page = parseInt(filters.page) || 1;
  const limit = parseInt(filters.limit) || 10;
  const skip = (page - 1) * limit;
  const sort = filters.sortBy ? { [filters.sortBy]: filters.order === 'desc' ? -1 : 1 } : {};

  const total = await Variant.countDocuments(query);
  const data = await Variant.find(query).skip(skip).limit(limit).sort(sort);

  return {
    total,
    page,
    pageSize: data.length,
    data,
  };
};

// ✅ Get Variant By ID
const getVariantById = async (id) => {
  return await Variant.findById(id);
};

// ✅ Update Variant
const updateVariant = async (id, data, files = []) => {
  const { price, cityPrices, ...safeData } = data;

  const updateData = { ...safeData };

  if (files && files.length > 0) {
    const newMedia = files.map((file) => ({
      url: `/uploads/variants/${file.filename}`,
      isPrimary: false,
    }));

    updateData.$push = { media: { $each: newMedia } };
  }

  if (data.vehicleId) {
    const vehicleExists = await Vehicle.exists({ _id: data.vehicleId });
    if (!vehicleExists) {
      throw new Error('Invalid vehicleId: Vehicle not found');
    }
  }

  return await Variant.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });
};

// ✅ Soft Delete Variant
const deleteVariant = async (id) => {
  return await Variant.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
};

export const variantService = {
  createVariant,
  getVariants,
  getVariantById,
  updateVariant,
  deleteVariant,
};
