// vehicle.service.js
import Vehicle from '../models/vehicle.model.js';

export const createVehicle = async (vehicleData) => {
    const vehicle = new Vehicle(vehicleData);
    return await vehicle.save();
};

export const getAllVehicles = async () => {
    return await Vehicle.find().populate('brandId');
};

export const getVehicleById = async (id) => {
    return await Vehicle.findById(id).populate('brandId');
};

export const updateVehicle = async (id, updateData) => {
    return await Vehicle.findByIdAndUpdate(id, updateData, { new: true }).populate('brandId');
};

export const deleteVehicle = async (id) => {
    return await Vehicle.findByIdAndDelete(id);
};

export const getVehiclesByBrandId = async (brandId) => {
    return await Vehicle.find({ brandId });
};
