// vehicle.service.js
import { vehicle as Vehicle } from '../models/index.js';

const createVehicle = async (vehicleData) => {
    const vehicle = new Vehicle(vehicleData);
    return await vehicle.save();
};

const getAllVehicles = async () => {
    return await Vehicle.find().populate('brandId');
};

const getVehicleById = async (id) => {
    return await Vehicle.findById(id).populate('brandId');
};

const updateVehicle = async (id, updateData) => {
    return await Vehicle.findByIdAndUpdate(id, updateData, { new: true }).populate('brandId');
};

const deleteVehicle = async (id) => {
    return await Vehicle.findByIdAndDelete(id);
};

const getVehiclesByBrandId = async (brandId) => {
    return await Vehicle.find({ brandId });
};

export const vehicleService = {
    createVehicle,
    getAllVehicles,
    getVehicleById,
    updateVehicle,
    deleteVehicle,
    getVehiclesByBrandId,
};