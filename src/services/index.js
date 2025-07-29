import { AdminService } from './admin.service.js';
import { reviewService } from './review.service.js';
import { BrandAdminService } from './brand-admin.service.js';
import { dealerService } from './dealer.service.js';
import { vehicleService } from './vehicle.service.js';
import { variantService } from './variant.service.js';
import { leadService } from './lead.service.js';
import { offerService } from './offer.service.js';
import { inventoryService } from './inventory.service.js';
import { analyticsService } from './analytics.service.js';
import { reportService } from './report.service.js';
import { userService } from './user.service.js';
import { cityPriceService } from './cityPrice.service.js';
import { dealerAdminService } from './dealer-admin.service.js';


export const services = {
  user: userService,
  dealer: dealerService,
  vehicle: vehicleService,
  variant: variantService,
  lead: leadService,
  offer: offerService,
  inventory: inventoryService,
  analytics: analyticsService,
  report: reportService,
  cityPrice: cityPriceService,
  review: reviewService,
  admin: AdminService,
  brandAdmin: BrandAdminService,  // Changed from brandAdminService to brandAdmin for consistency
  dealerAdmin: dealerAdminService
};

export default services;