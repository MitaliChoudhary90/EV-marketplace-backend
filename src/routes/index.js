import adminRoutes from './admin.route.js';
import reviewRoutes from './review.route.js';
import cityPriceRoutes from './cityPrice.route.js';
import offerRoutes from './offer.route.js';
import inventoryRoutes from './inventory.route.js';
import variantRoutes from './variant.route.js';
import brandRoutes from './brand.route.js';
import brandAdminRoutes from './brand-admin.route.js';
import dealerRoutes from './dealer.route.js';
import vehicleRoutes from './vehicle.route.js';
import leadRoutes from './lead.route.js';
import analyticsRoutes from './analytics.route.js';
import reportRoutes from './report.route.js';
import express from 'express';
import userRoutes from './user.route.js';
import adminRouter from './admin.route.js';



const router = express.Router();
router.use('/brands', brandRoutes);
router.use('/dealers', dealerRoutes);
router.use('/vehicles', vehicleRoutes);
router.use('/leads', leadRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/reports', reportRoutes);
router.use('/admin', adminRouter);
router.use('/brand', brandRoutes);
router.use('/brand/admin', brandAdminRoutes);
router.use('/dealer', dealerRoutes);
router.use('/variants', variantRoutes);
router.use('/inventory',inventoryRoutes);
router.use('/users', userRoutes);
router.use('/city-prices', cityPriceRoutes);
        
export default router;
