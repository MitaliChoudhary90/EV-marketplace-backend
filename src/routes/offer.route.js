// offer.routes.js
import { Router } from 'express';
import { getOffer } from '../controllers/offer.controller.js';

const router = Router();

router.get('/', getOffer);

export default router;