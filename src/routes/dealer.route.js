// dealer.routes.js
import express from 'express';
import { Router } from 'express';
import * as dealerController from '../controllers/dealer.controller.js';

const router = Router();

router.post('/', dealerController.createDealer);
router.get('/', dealerController.getAllDealers);
router.get('/:id', dealerController.getDealerById);
router.put('/:id', dealerController.updateDealer);
router.delete('/:id', dealerController.deleteDealer);

// Get all dealers for a brand
router.get('/brand/:brandId', dealerController.getDealersByBrandId);

export default router;
