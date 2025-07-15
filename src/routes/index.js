// src/routes/index.js
import express from 'express';
import userRoutes from './user.route.js';

const router = express.Router();

// Group all routes here
router.use('/users', userRoutes);
// router.use('/auth', authRoutes); // Add more as needed

export default router;
