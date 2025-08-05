import express from 'express';
import multer from 'multer';
import { cityPriceController } from '../controllers/cityPrice.controller.js';

const router = express.Router();
const upload = multer(); // Memory storage is default for parsing form-data
// Create new City Price entry
router.post('/', upload.none(), cityPriceController.createCityPrice);

// Get all city prices with filters, pagination, etc.
router.get('/', cityPriceController.getAllCityPrices);

// Get city price by ID
router.get('/:id', cityPriceController.getCityPriceById);

// Update city price by ID
router.put('/:id', upload.none(),cityPriceController.updateCityPrice);

// Delete city price by ID
router.delete('/:id', cityPriceController.deleteCityPrice);

export default router;
