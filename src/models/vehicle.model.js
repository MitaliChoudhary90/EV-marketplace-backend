import { Schema, model } from 'mongoose';
import slugify from 'slugify';

const VehicleSchema = new Schema({
  // Basic Info
  name: { type: String, required: true },
  brandId: { type: Schema.Types.ObjectId, ref: 'Brand', required: true },
  slug: { type: String, unique: true },

  // Classification
  bodyType: { type: String, enum: ['SUV', 'Sedan', 'Hatchback', 'MPV', 'Coupe', 'Convertible', 'Pickup', 'Other'] },
  fuelTypes: [{ type: String }],
  transmissionTypes: [{ type: String }],
  seatingCapacity: { type: Number },

  // Specifications
  engine: { type: String },
  horsepower: { type: String },
  torque: { type: String },
  topSpeed: { type: String },
  acceleration: { type: String },
  mileage: { type: String },

  // Dimensions
  length: { type: String },
  width: { type: String },
  height: { type: String },
  wheelbase: { type: String },
  bootSpace: { type: String },
  groundClearance: { type: String },

  // Pricing
  startingPrice: { type: Number },
  maxPrice: { type: Number },

  // Features & Content
  features: [{ type: String }],

  // Media
  images: [{
    url: { type: String, required: true },
    isPrimary: { type: Boolean, default: false },
    label: { type: String }
  }],
  videos: [{ type: String }],
  brochureUrls: [{ type: String }],

  // Status Flags
  status: { type: String, enum: ['active', 'inactive', 'upcoming'], default: 'active' },
  isFeatured: { type: Boolean, default: false },
  isNewLaunch: { type: Boolean, default: false },
  safetyRating: { type: Number },

  // SEO & Tags
  tags: [{ type: String }],
  metaTitle: { type: String },
  metaDescription: { type: String },
  metaKeywords: [{ type: String }],

  // Availability
  availableInStates: [{ type: String }],

  // Finance
  insurancePrice: { type: Number },
  emiOptions: [{
    downPayment: Number,
    monthlyEMI: Number,
    tenureMonths: Number
  }],

  // New: Color Options
  colors: [{
    name: { type: String },       
    hexCode: { type: String },     
    imageUrl: { type: String }    
  }],

  // New: FAQs
  faqs: [{
    question: { type: String },
    answer: { type: String }
  }],

  // New: Pros and Cons
  pros: [{ type: String }],
  cons: [{ type: String }],

  // New: Reviews
  reviews: [{
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    rating: { type: Number },
    comment: { type: String },
    createdAt: { type: Date, default: Date.now }
  }],

  // Timestamps
  insert_date: Number,
  update_date: Number
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtuals
VehicleSchema.virtual('variants', {
  ref: 'Variant',
  localField: '_id',
  foreignField: 'vehicleId'
});

VehicleSchema.virtual('inventories', {
  ref: 'Inventory',
  localField: '_id',
  foreignField: 'vehicleId'
});

// Indexes
VehicleSchema.index({ brandId: 1, bodyType: 1 });
VehicleSchema.index({ slug: 1 });
VehicleSchema.index({ status: 1, isFeatured: 1 });

// Pre-save hook
VehicleSchema.pre('save', function (next) {
  const now = Date.now();
  if (!this.insert_date) this.insert_date = now;
  this.update_date = now;
  if (!this.slug && this.name) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

// Pre-update hook
VehicleSchema.pre('findOneAndUpdate', function (next) {
  this.set({ update_date: Date.now() });
  next();
});

export default model('Vehicle', VehicleSchema);
