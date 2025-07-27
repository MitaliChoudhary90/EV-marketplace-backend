import { Router } from 'express';
import { dealerController } from '../controllers/dealer.controller.js';

const router = Router();

// ===== Location-Based Dealer Search =====
router.get('/nearby', dealerController.findNearbyDealers);
router.get('/brand/:brandId/nearby', dealerController.findNearbyDealersByBrand);

// ===== Basic Dealer CRUD =====
// Supports ?page=1&limit=10&search=keyword
router.post('/', dealerController.createDealer);
router.get('/', dealerController.getAllDealers);
router.get('/:id', dealerController.getDealerById);
router.put('/:id', dealerController.updateDealer);
router.delete('/:id', dealerController.deleteDealer);

// ===== Brand-specific Dealers with Pagination & Search =====
// GET /brand/:brandId?page=1&limit=10&search=keyword
router.get('/brand/:brandId', dealerController.getDealersByBrandId);

// ===== Dealer Inventory =====
router.get('/:dealerId/inventory', dealerController.getDealerInventory);
router.post('/:dealerId/inventory', dealerController.addInventoryForDealer);
router.put('/inventory/:inventoryId', dealerController.updateDealerInventory);

// ===== Dealer Offers =====
router.get('/:dealerId/offers', dealerController.getDealerOffers);
router.post('/:dealerId/offers', dealerController.addOfferForDealer);
router.put('/offers/:offerId', dealerController.updateDealerOffer);

// ===== Dealer Leads =====
router.get('/:dealerId/leads', dealerController.getDealerLeads);
router.put('/leads/:leadId/status', dealerController.updateDealerLeadStatus);

// ===== Dealer Performance =====
router.get('/:dealerId/performance', dealerController.getDealerPerformanceMetrics);
router.put('/:dealerId/performance', dealerController.updateDealerPerformanceMetrics);

// ===== City Pricing =====
router.get('/:dealerId/city-pricing', dealerController.getDealerCityPrices);
router.post('/:dealerId/city-pricing', dealerController.setDealerCityPrice);

// ===== Reports & Feedback =====
router.get('/:dealerId/reports', dealerController.getDealerReports);
router.post('/feedback', dealerController.addDealerFeedback);

// ===== Dashboard Summary =====
router.get('/:dealerId/summary', dealerController.getDealerDashboardSummary);

export default router;
