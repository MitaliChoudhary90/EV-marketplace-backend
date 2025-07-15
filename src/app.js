// src/app.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import registerRoutes from './routes/index.js';
import errorHandler from './middlewares/error.middleware.js';
import passport from './config/passport.js'; 
dotenv.config();

const app = express();

// Connect to MongoDB
connectDB();

// Middlewares
app.use(cors()); // Enable CORS
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());
// Prefix all routes with /api/v1
app.use('/api/v1', registerRoutes);

// Global Error Handler
app.use(errorHandler);

export default app;
