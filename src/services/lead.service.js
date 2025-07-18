// lead.service.js
import { lead as Lead } from '../models/index.js';

const getLead = async () => {
  return 'lead service result';
};

export const leadService = {
  getLead,
};
