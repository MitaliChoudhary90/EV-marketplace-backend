// review.routes.js
import { Router } from 'express';
import { getReview } from '../controllers/review.controller.js';

const router = Router();

router.get('/', getReview);

export default router;