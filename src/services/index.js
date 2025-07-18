import { userService } from './user.service.js';
import { brandService } from './brand.service.js';
import { dealerService } from './dealer.service.js';
import { vehicleService } from './vehicle.service.js';
import { leadService } from './lead.service.js';
import { reportService } from './report.service.js';
import { analyticsService } from './analytics.service.js'; 

export default {
  user: userService,
  brand: brandService,
  dealer: dealerService,
  vehicle: vehicleService,
  lead: leadService,
  report: reportService,
  analytics: analyticsService,
};
