// dealer.routes.js
import { Router } from 'express';
import { getDealer } from '../controllers/dealer.controller.js';

const router = Router();

router.get('/', getDealer);

export default router;