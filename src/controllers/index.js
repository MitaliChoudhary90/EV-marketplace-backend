import report from './report.controller.js';
import analytics from './analytics.controller.js';
import lead from './lead.controller.js';
import vehicle from './vehicle.controller.js';
import dealer from './dealer.controller.js';
import brand from './brand.controller.js';
//import user from './user.controller.js';
import {userController} from './user.controller.js';

export default {
  user :userController,
  brand,
  dealer,
  vehicle,
  lead,
  analytics,
  report,
};

