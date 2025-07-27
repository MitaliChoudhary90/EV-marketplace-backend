// src/models/brand.model.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const brandAminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },

    slug: {
      type: String,
      lowercase: true,
      trim: true,
      unique: true,
    },

    brandCode: {
      type: String,
      trim: true,
      unique: true,
    },

    logoUrl: String,

    email: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    phone: {
      type: String,
      minlength: 10,
      maxlength: 15,
      trim: true,
    },

    website: String,

    contactPerson: {
      name: String,
      email: String,
      phone: String,
    },

    contactInfo: {
      phone: { type: String, trim: true },
      email: { type: String, trim: true },
      address: {
        street: { type: String },
        city: { type: String },
        state: { type: String },
        country: { type: String, default: 'India' },
        zip: { type: String },
      },
    },

    performance: {
      topSpeed: { type: String },
      acceleration: { type: String },
      range: { type: String },
    },

    gstNumber: {
      type: String,
      trim: true,
      uppercase: true,
      unique: true,
    },

    panNumber: {
      type: String,
      trim: true,
      uppercase: true,
    },
    role: {
      type: String,
      default: 'brandadmin',
    },

    cinNumber: {
      type: String,
      trim: true,
      uppercase: true,
    },

    tanNumber: {
      type: String,
      trim: true,
      uppercase: true,
    },

    registrationDocUrls: [String],

    address: {
      street: String,
      city: String,
      state: String,
      country: { type: String, default: 'India' },
      pincode: String,
      landmark: String,
    },

    category: {
      type: String,
      enum: ['OEM', 'Used Car Dealer', 'EV Manufacturer'],
      default: 'OEM',
    },

    tier: {
      type: String,
      enum: ['A', 'B', 'C'],
      default: 'B',
    },

    status: {
      type: String,
      enum: ['active', 'inactive', 'pending', 'rejected'],
      default: 'pending',
    },

    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },

    insert_date: {
      type: Number,
      default: () => Date.now(),
    },

    update_date: Number,

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },

    linkedAdmins: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Admin' }],

    assignedDealers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Dealer' }],

    productLines: [String],

    geoLocation: {
      lat: Number,
      lng: Number,
    },

    kycCompleted: {
      type: Boolean,
      default: false,
    },

    documentsVerified: {
      type: Boolean,
      default: false,
    },

    bankDetails: {
      accountNumber: String,
      ifscCode: String,
      bankName: String,
    },
  },
  {
    timestamps: false,
  }
);

// ✅ Hash password before saving
brandAminSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// ✅ Compare password method
brandAminSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const brandAminSchemas= mongoose.model('adminBrand', brandAminSchema);
export default brandAminSchemas;
