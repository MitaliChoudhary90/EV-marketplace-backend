// src/app.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import registerRoutes from './routes/index.js';
import errorHandler from './middlewares/error.middleware.js';
import passport from './config/passport.js';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';

dotenv.config();

const app = express();

// Connect to MongoDB
connectDB();

// Middlewares
app.use(cors({
  origin: 'http://localhost:5173', // React app origin
  credentials: true,               // Allow cookies to be sent
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(passport.initialize());

// Ensure uploads/vehicles directory exists
const uploadPath = path.join(process.cwd(), 'uploads', 'vehicles');
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// Serve uploads folder statically so images/videos can be accessed publicly
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Routes
app.use('/api/v1', registerRoutes);

// Global Error Handler
app.use(errorHandler);

export default app;
