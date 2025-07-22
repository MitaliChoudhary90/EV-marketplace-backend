// cityPrice.routes.js
import { Router } from 'express';
import { getCityPrice } from '../controllers/cityPrice.controller.js';

const router = Router();

router.get('/', getCityPrice);

export default router;