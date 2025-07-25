// src/models/superAdmin.model.js
import { Schema, model } from 'mongoose';
import bcrypt from 'bcrypt';

const superAdminSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 3,
      select: false,
    },

    phone: {
      type: String,
      minlength: 10,
      maxlength: 15,
      trim: true,
    },
    role: {
        type: String,
        default: 'superadmin',
        enum: ['superadmin'],
      },

    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },

    createdAt: {
      type: Date,
      default: () => new Date(),
    },

    updatedAt: {
      type: Date,
    },
  },
  {
    timestamps: false,
  }
);

// Password hashing
superAdminSchema.pre('save', async function (next) {
  if (this.isModified('password')) {
    try {
      this.password = await bcrypt.hash(this.password, 10);
    } catch (err) {
      return next(err);
    }
  }

  this.updatedAt = new Date();
  next();
});

// Password comparison
superAdminSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const SuperAdmin = model('SuperAdmin', superAdminSchema);
export default SuperAdmin;
