// src/app.js
import express from 'express';
import connectDB from './config/db.js';
import registerRoutes from './routes/index.js';
import errorHandler from './middlewares/error.middleware.js';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

connectDB();

app.use(express.json());

registerRoutes(app); // ✅ now this will work

app.use(errorHandler);

export default app;
