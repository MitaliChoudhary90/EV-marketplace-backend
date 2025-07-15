import { Schema, model } from 'mongoose';
import bcrypt from 'bcrypt';
import { ROLES } from '../constants/roles.js'; // ['admin', 'user']

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },

    password: {
      type: String,
      required: true,
      minlength: 3,
      select: false // Exclude password by default on find queries
    },

    phone: {
      type: String,
      trim: true
    },

    role: {
      type: String,
      enum: Object.values(ROLES), // ['admin', 'user']
      default: ROLES.USER,
      required: true
    },

    dashboardAccess: [
      {
        type: String,
        enum: ['admin', 'dealer', 'brand', 'finance', 'user']
      }
    ],

    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended'],
      default: 'active'
    },

    assignedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true
  }
);

// ✅ Hash password before saving (on create/update)
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    this.password = await bcrypt.hash(this.password, 10);
    next();
  } catch (err) {
    next(err);
  }
});

// ✅ Method to compare raw password with hashed password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// ✅ Export model
export default model('User', userSchema);
