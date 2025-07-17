import * as vehicleService from '../services/vehicle.service.js';

export const createVehicle = async (req, res, next) => {
    try {
        const vehicle = await vehicleService.createVehicle(req.body);
        res.status(201).json(vehicle);
    } catch (err) {
        next(err);
    }
};

export const getAllVehicles = async (req, res, next) => {
    try {
        const vehicles = await vehicleService.getAllVehicles();
        res.status(200).json(vehicles);
    } catch (err) {
        next(err);
    }
};

export const getVehicleById = async (req, res, next) => {
    try {
        const vehicle = await vehicleService.getVehicleById(req.params.id);
        if (!vehicle) {
            return res.status(404).json({ message: 'Vehicle not found' });
        }
        res.status(200).json(vehicle);
    } catch (err) {
        next(err);
    }
};

export const updateVehicle = async (req, res, next) => {
    try {
        const vehicle = await vehicleService.updateVehicle(req.params.id, req.body);
        if (!vehicle) {
            return res.status(404).json({ message: 'Vehicle not found' });
        }
        res.status(200).json(vehicle);
    } catch (err) {
        next(err);
    }
};

export const deleteVehicle = async (req, res, next) => {
    try {
        const vehicle = await vehicleService.deleteVehicle(req.params.id);
        if (!vehicle) {
            return res.status(404).json({ message: 'Vehicle not found' });
        }
        res.status(200).json({ message: 'Vehicle deleted' });
    } catch (err) {
        next(err);
    }
};

export const getVehiclesByBrandId = async (req, res, next) => {
    try {
        const vehicles = await vehicleService.getVehiclesByBrandId(req.params.brandId);
        res.status(200).json(vehicles);
    } catch (err) {
        next(err);
    }
};
