// vehicle.routes.js
import { Router } from 'express';
import * as vehicleController from '../controllers/vehicle.controller.js';

const router = Router();

router.post('/', vehicleController.createVehicle);
router.get('/', vehicleController.getAllVehicles);
router.get('/:id', vehicleController.getVehicleById);
router.put('/:id', vehicleController.updateVehicle);
router.delete('/:id', vehicleController.deleteVehicle);
router.get('/brand/:brandId', vehicleController.getVehiclesByBrandId);

export default router;
