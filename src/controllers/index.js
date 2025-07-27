
import {reviewController} from './review.controller.js';
import { userController } from './user.controller.js';
import { brandController } from './brand.controller.js';
import { dealerController } from './dealer.controller.js';
import { vehicleController } from './vehicle.controller.js';
import { variantController } from './variant.controller.js';
import { offerController } from './offer.controller.js';
import { inventoryController } from './inventory.controller.js';
import { leadController } from './lead.controller.js';
import { analyticsController } from './analytics.controller.js';
import { reportController } from './report.controller.js';
import { cityPriceController } from './cityPrice.controller.js';
import { BrandAdminController } from './brand-admin.controller.js';
import { DealerAdminController } from './dealer-admin.controller.js';
import { AdminController } from './admin.controller.js';

export default {
  user: userController,
  brand: brandController,
  dealer: dealerController,
  vehicle: vehicleController,
  variant: variantController,
  offer: offerController,
  inventory: inventoryController,
  lead: leadController,
  analytics: analyticsController,
  report: reportController,
  cityPrice: cityPriceController,
  review:reviewController,
  admin:AdminController,
  brandAdmin: BrandAdminController,
  dealerAdmin: DealerAdminController, 
}