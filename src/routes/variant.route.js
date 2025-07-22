// variant.routes.js
import { Router } from 'express';
import { getVariant } from '../controllers/variant.controller.js';

const router = Router();

router.get('/', getVariant);

export default router;