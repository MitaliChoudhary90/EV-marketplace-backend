// vehicle.routes.js
import { Router } from 'express';
import { getVehicle } from '../controllers/vehicle.controller.js';

const router = Router();

router.get('/', getVehicle);

export default router;