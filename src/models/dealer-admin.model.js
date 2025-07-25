import mongoose from 'mongoose';

const dealerAdminSchema = new mongoose.Schema(
  {
    // Personal Details
    name: {
      type: String,
      required: true,
      trim: true,
    },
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
      minlength: 6,
      select: false,
    },
    phone: {
      type: String,
      required: true,
      minlength: 10,
      maxlength: 15,
      trim: true,
    },

    // Company Details
    dealershipName: {
      type: String,
      required: true,
      trim: true,
    },
    dealershipCode: {
      type: String,
      unique: true,
      trim: true,
    },
    gstNumber: {
      type: String,
      trim: true,
    },
    panNumber: {
      type: String,
      trim: true,
    },
    registrationNumber: {
      type: String,
      trim: true,
    },
    companyType: {
      type: String,
      enum: ['proprietorship', 'partnership', 'pvt_ltd', 'llp', 'others'],
    },

    address: {
      street: { type: String },
      city: { type: String },
      state: { type: String },
      country: { type: String, default: 'India' },
      postalCode: { type: String },
    },

    documents: {
      gstCertificateUrl: String,
      panCardUrl: String,
      registrationCertificateUrl: String,
      aadhaarUrl: String,
    },

    role: {
      type: String,
      enum: ['dealer'],
      default: 'dealer',
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended'],
      default: 'active',
    },

    dashboardAccess: [String], // optional if you want to restrict what they can see

    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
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
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    update_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
  },
  {
    timestamps: false,
  }
);

export const DealerAdmin = mongoose.model('DealerAdmin', dealerAdminSchema);
export default DealerAdmin;
