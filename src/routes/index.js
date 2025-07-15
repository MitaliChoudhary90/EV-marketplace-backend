import brandRoutes from './brand.route.js';
import dealerRoutes from './dealer.route.js';
import vehicleRoutes from './vehicle.route.js';
import leadRoutes from './lead.route.js';
import analyticsRoutes from './analytics.route.js';
import reportRoutes from './report.route.js';
import express from 'express';
import userRoutes from './user.route.js';

const router = express.Router();
router.use('/api/brands', brandRoutes);
router.use('/api/dealers', dealerRoutes);
router.use('/api/vehicles', vehicleRoutes);
router.use('/api/leads', leadRoutes);
router.use('/api/analytics', analyticsRoutes);
router.use('/api/reports', reportRoutes);

router.use('/users', userRoutes);

export default router;
