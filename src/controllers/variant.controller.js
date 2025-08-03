import mongoose from 'mongoose';
import { variantService } from '../services/variant.service.js';
import { vehicle as Vehicle } from '../models/index.js';

export const variantController = {
  /* -------------------------- CREATE -------------------------- */
  createVariant: async (req, res, next) => {
    try {
      const { vehicleId } = req.body;

      if (!vehicleId || !mongoose.Types.ObjectId.isValid(vehicleId)) {
        return res.status(400).json({ success: false, message: 'Invalid or missing vehicleId' });
      }

      const vehicle = await Vehicle.findById(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ success: false, message: 'Vehicle not found' });
      }

      // Remove price and cityPrices from req.body if present
      const { price, cityPrices, ...safeData } = req.body;

      const variant = await variantService.createVariant(safeData, req.files);

      // Add variant ID to vehicle
      vehicle.variants.push(variant._id);
      await vehicle.save();

      res.status(201).json({ success: true, data: variant });
    } catch (error) {
      next(error);
    }
  },

  /* -------------------------- GET ALL -------------------------- */
  getVariants: async (req, res, next) => {
    try {
      const variants = await variantService.getVariants(req.query);
      res.status(200).json({ success: true, ...variants });
    } catch (error) {
      next(error);
    }
  },

  /* -------------------------- GET BY ID -------------------------- */
  getVariantById: async (req, res, next) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: 'Invalid variant ID' });
      }

      const variant = await variantService.getVariantById(id);
      if (!variant) {
        return res.status(404).json({ success: false, message: 'Variant not found' });
      }

      res.status(200).json({ success: true, data: variant });
    } catch (error) {
      next(error);
    }
  },

  /* -------------------------- UPDATE -------------------------- */
  updateVariant: async (req, res, next) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: 'Invalid variant ID' });
      }

      // Remove price and cityPrices from req.body if present
      const { price, cityPrices, ...safeData } = req.body;

      const variant = await variantService.updateVariant(id, safeData, req.files);
      if (!variant) {
        return res.status(404).json({ success: false, message: 'Variant not found or not updated' });
      }

      res.status(200).json({ success: true, data: variant });
    } catch (error) {
      next(error);
    }
  },

  /* -------------------------- DELETE -------------------------- */
  deleteVariant: async (req, res, next) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: 'Invalid variant ID' });
      }

      // Find variant to get vehicleId
      const variant = await variantService.getVariantById(id);
      if (!variant) {
        return res.status(404).json({ success: false, message: 'Variant not found' });
      }

      // Delete the variant
      const deleted = await variantService.deleteVariant(id);

      // Remove variant ID from vehicle
      await Vehicle.updateOne(
        { _id: variant.vehicleId },
        { $pull: { variants: variant._id } }
      );

      res.status(200).json({ success: true, message: 'Variant deleted successfully', data: deleted });
    } catch (error) {
      next(error);
    }
  }
};
