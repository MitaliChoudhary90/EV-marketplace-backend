// src/models/admin.model.js
import { Schema, model } from 'mongoose';
import bcrypt from 'bcrypt';

const adminSchema = new Schema(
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
      enum: ['subadmin'],
      default: 'subadmin',
    },

    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
    dashboardAccess: [
      {
        type: String,
        enum: ['subadmin', 'dealer', 'brand'],
      },
    ],
    assignedBy: {
      type: Schema.Types.ObjectId,
      ref: 'Admin',
    },
    insert_date: {
      type: Number,
      default: () => Date.now(),
    },
    update_date: {
      type: Number, 
    },
    insert_by: {
      type: Schema.Types.ObjectId,
      ref: 'Admin',
    },
    update_by: {
      type: Schema.Types.ObjectId,
      ref: 'Admin',
    },
  },
  {
    timestamps: false,
  }
);

// Password hashing
adminSchema.pre('save', async function (next) {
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
adminSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const Admin = model('Admin', adminSchema);
export default Admin;
