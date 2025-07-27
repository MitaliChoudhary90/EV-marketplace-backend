import express from 'express';
import {
  createDealerAdmin,
  getAllDealerAdmins,
  getDealerAdminById,
  updateDealerAdmin,
  deleteDealerAdmin,
} from '../controllers/dealer-admin.controller.js';

const router = express.Router();

router.post('/', createDealerAdmin);
router.get('/', getAllDealerAdmins);
router.get('/:id', getDealerAdminById);
router.put('/:id', updateDealerAdmin);
router.delete('/:id', deleteDealerAdmin);

export default router;
