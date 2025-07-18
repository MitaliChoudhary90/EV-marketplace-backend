// analytics.service.js

import { analytics as Analytics } from '../models/index.js';

const getAnalytics = async () => {
  return 'analytics service result';
};

export const analyticsService = {
  getAnalytics,
};
