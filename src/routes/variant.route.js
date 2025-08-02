// variant.routes.js
import { Router } from 'express';
import { variantUpload } from '../middlewares/multerConfig.js';
import { variantController } from '../controllers/variant.controller.js';

const router = Router();

/* -------------------- VARIANT CRUD ROUTES -------------------- */

// ✅ Create Variant (with media upload)
router.post('/', variantUpload, variantController.createVariant);

// ✅ Get All Variants (with filters, pagination, sorting)
router.get('/', variantController.getVariants);

// ✅ Get Variant by ID
router.get('/:id', variantController.getVariantById);

// ✅ Update Variant (with optional media upload)
router.put('/:id', variantUpload, variantController.updateVariant);

// ✅ Soft Delete Variant
router.delete('/:id', variantController.deleteVariant);

export default router;
