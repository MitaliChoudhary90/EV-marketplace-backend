import { Router } from 'express';
import { vehicleController } from '../controllers/vehicle.controller.js';

const router = Router();

router.post('/', vehicleController.createVehicle);
router.get('/list', vehicleController.getAllVehicles);
router.get('/:id', vehicleController.getVehicleById);
router.put('/:id', vehicleController.updateVehicle);
router.delete('/:id', vehicleController.deleteVehicle);

// Get all vehicles for a brand
router.get('/brand/:brandId', vehicleController.getVehiclesByBrandId);


// ✅ New route: Get price of a vehicle for a specific city
router.get('/:id/price', vehicleController.getVehiclePriceByCity);

export default router;
