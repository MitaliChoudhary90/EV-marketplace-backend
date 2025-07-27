import { Router } from 'express';
import { inventoryController } from '../controllers/inventory.controller.js';

const router = Router();

/**
 * NOTE: Keep global routes BEFORE `/:id` routes to avoid conflicts.
 */

/* ----------------------------- CRUD ------------------------------------ */
router.post('/', inventoryController.createInventory);
router.post('/bulk-upsert', inventoryController.bulkUpsertInventories);
router.get('/', inventoryController.getAllInventories);
router.get('/:id', inventoryController.getInventoryById);
router.put('/:id', inventoryController.updateInventory);
router.delete('/:id', inventoryController.deleteInventory);

/* --------------------- Dealer / Vehicle / Variant ---------------------- */
router.get('/dealer/:dealerId', inventoryController.getDealerInventory);
router.get('/vehicle/:vehicleId', inventoryController.getVehicleInventory);
router.get('/variant/:variantId', inventoryController.getVariantInventory);
router.get('/vehicle/:vehicleId/group-by-dealer', inventoryController.groupInventoryByDealerForVehicle);

/* ----------------------- Best Price / Cheapest ------------------------- */
router.get('/best-price/variant/:variantId', inventoryController.getBestDealerPriceForVariant);
router.get('/best-price/vehicle/:vehicleId', inventoryController.getBestDealerPriceForVehicle);

/* -------------------------- Stock Management --------------------------- */
router.post('/:inventoryId/increment-stock', inventoryController.incrementStock);
router.post('/:inventoryId/stock-availability', inventoryController.setStockAvailability);

/* --------------------------- KPIs / Summaries -------------------------- */
router.get('/dealer/:dealerId/summary', inventoryController.dealerInventorySummary);
router.get('/vehicle/:vehicleId/summary', inventoryController.vehicleInventorySummaryAcrossDealers);

/* ---------------------------- Leads ------------------------------------ */
router.get('/:inventoryId/leads', inventoryController.getLeadsForInventory);

export default router;
