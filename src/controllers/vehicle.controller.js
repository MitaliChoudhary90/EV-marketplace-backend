import services from '../services/index.js';

const createVehicle = async (req, res, next) => {
    try {
        const vehicle = await services.vehicle.createVehicle(req.body);
        res.status(201).json({ success: true, message: 'Vehicle created', data: vehicle });
    } catch (err) {
        next(err);
    }
};

const getAllVehicles = async (req, res, next) => {
    try {
        const vehicles = await services.vehicle.getAllVehicles();
        res.status(200).json({ success: true, data: vehicles });
    } catch (err) {
        next(err);
    }
};

const getVehicleById = async (req, res, next) => {
    try {
        const vehicle = await services.vehicle.getVehicleById(req.params.id);
        if (!vehicle) {
            return res.status(404).json({ success: false, message: 'Vehicle not found' });
        }
        res.status(200).json({ success: true, data: vehicle });
    } catch (err) {
        next(err);
    }
};

const updateVehicle = async (req, res, next) => {
    try {
        const vehicle = await services.vehicle.updateVehicle(req.params.id, req.body);
        if (!vehicle) {
            return res.status(404).json({ success: false, message: 'Vehicle not found' });
        }
        res.status(200).json({ success: true, message: 'Vehicle updated', data: vehicle });
    } catch (err) {
        next(err);
    }
};

const deleteVehicle = async (req, res, next) => {
    try {
        const vehicle = await services.vehicle.deleteVehicle(req.params.id);
        if (!vehicle) {
            return res.status(404).json({ success: false, message: 'Vehicle not found' });
        }
        res.status(200).json({ success: true, message: 'Vehicle deleted' });
    } catch (err) {
        next(err);
    }
};

const getVehiclesByBrandId = async (req, res, next) => {
    try {
        const vehicles = await services.vehicle.getVehiclesByBrandId(req.params.brandId);
        res.status(200).json({ success: true, data: vehicles });
    } catch (err) {
        next(err);
    }
};

export const vehicleController = {
    createVehicle,
    getAllVehicles,
    getVehicleById,
    updateVehicle,
    deleteVehicle,
    getVehiclesByBrandId,
};
