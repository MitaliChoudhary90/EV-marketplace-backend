// src/models/brand.model.js
import mongoose from 'mongoose';

const brandSchema = new mongoose.Schema(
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

    logoUrl: {
      type: String,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
    },

    phone: {
      type: String,
      minlength: 10,
      maxlength: 15,
      trim: true,
    },

    website: {
      type: String,
      trim: true,
    },

    contactPerson: {
      name: { type: String, trim: true },
      email: { type: String, trim: true },
      phone: { type: String, trim: true },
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

    registrationDocUrls: [String], // list of PDF/image URLs

    address: {
      street: { type: String },
      city: { type: String },
      state: { type: String },
      country: { type: String, default: 'India' },
      pincode: { type: String },
      landmark: { type: String },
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

    update_date: {
      type: Number,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },

    linkedAdmins: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Admin',
      },
    ],

    assignedDealers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Dealer',
      },
    ],

    productLines: [String], // e.g., ['SUV', 'Hatchback', 'EV']

    geoLocation: {
      lat: { type: Number },
      lng: { type: Number },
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
      accountNumber: { type: String },
      ifscCode: { type: String },
      bankName: { type: String },
    },
  },
  {
    timestamps: false,
  }
);

const Brand = mongoose.model('Brand', brandSchema);
export default Brand;
