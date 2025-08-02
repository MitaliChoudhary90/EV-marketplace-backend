import express from 'express';
import { vehicleUpload } from '../middlewares/multerConfig.js';
import { vehicleController } from '../controllers/vehicle.controller.js';

const router = express.Router();

// Create Vehicle (with optional image upload if needed)
router.post('/', vehicleUpload, vehicleController.createVehicle);

// Get All Vehicles with filters, pagination, search
router.get('/', vehicleController.getAllVehicles); // or getAllVehicles if you chose that naming

// Get Vehicle by ID
router.get('/:id', vehicleController.getVehicleById);

// Update Vehicle
router.put('/:id',vehicleUpload, vehicleController.updateVehicle);

// Soft Delete Vehicle
router.delete('/:id', vehicleController.deleteVehicle);

export default router;
