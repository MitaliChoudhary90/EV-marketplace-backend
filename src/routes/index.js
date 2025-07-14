// src/routes/index.js
import userRoutes from './user.route.js';

export default function registerRoutes(app) {
  app.use('/api/users', userRoutes);
}
