import { userController } from './user.controller.js';
import brandController from './brand.controller.js';
import dealerController from './dealer.controller.js';
import vehicleController from './vehicle.controller.js';
import leadController from './lead.controller.js';
import analyticsController from './analytics.controller.js';
import reportController from './report.controller.js';

export default {
  user: userController,
  brand: brandController,
  dealer: dealerController,
  vehicle: vehicleController,
  lead: leadController,
  analytics: analyticsController,
  report: reportController,
};
