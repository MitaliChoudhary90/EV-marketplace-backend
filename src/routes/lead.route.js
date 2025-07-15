// lead.routes.js
import { Router } from 'express';
import { getLead } from '../controllers/lead.controller.js';

const router = Router();

router.get('/', getLead);

export default router;