<<<<<<< HEAD
import { userService } from './user.service.js';

export default {
  user: userService
=======
import report from './report.service.js';
import analytics from './analytics.service.js';
import lead from './lead.service.js';
import vehicle from './vehicle.service.js';
import dealer from './dealer.service.js';
import brand from './brand.service.js';
//import user from './user.service.js';

export default {
  user,
  brand,
  dealer,
  vehicle,
  lead,
  analytics,
  report,
>>>>>>> bf34965 (DB Connected plus set up the Brand Module)
};
