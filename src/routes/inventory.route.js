import express from 'express';
import multer from 'multer';
import { inventoryController } from '../controllers/inventory.controller.js';

const router = express.Router();
const upload = multer(); // handles only text-based form-data
// ✅ Create a new inventory record
router.post('/', upload.none(),inventoryController.createInventory);

// ✅ Get all inventories with filtering, pagination, sorting
router.get('/', inventoryController.getAllInventories);

// ✅ Get a single inventory record by ID
router.get('/:id', inventoryController.getInventoryById);

// ✅ Update an inventory record by ID
router.put('/:id', upload.none(), inventoryController.updateInventory);

// ✅ Delete an inventory record by ID
router.delete('/:id', inventoryController.deleteInventory);

export default router;
