import Joi from 'joi';
import mongoose from 'mongoose';

// Custom validator to ensure ObjectId format
const objectId = Joi.string().custom((value, helpers) => {
  if (!mongoose.Types.ObjectId.isValid(value)) {
    return helpers.error('any.invalid');
  }
  return value;
}, 'ObjectId Validation');

// Create user schema
export const createUserSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),

  email: Joi.string().email().required(),

  password: Joi.string().min(6).required(),

  phone: Joi.string().pattern(/^[0-9]{10,15}$/).optional(),

  
});

// Update user schema (all fields optional)
export const updateUserSchema = Joi.object({
  name: Joi.string().min(2).max(100).optional(),

  email: Joi.string().email().optional(),

  password: Joi.string().min(6).optional(),

  phone: Joi.string().pattern(/^[0-9]{10,15}$/).optional(),

  role: objectId.optional(),

  dashboardAccess: Joi.array().items(
    Joi.string().valid('admin', 'dealer', 'brand', 'finance', 'user')
  ).optional(),

  status: Joi.string().valid('active', 'inactive', 'suspended').optional(),

  assignedBy: objectId.optional(),

  profilePicture: Joi.string().uri().optional()
});
