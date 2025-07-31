import { Schema, model } from 'mongoose';
import slugify from 'slugify';

// Variant Subschema (embedded in Vehicle)
const VariantSchema = new Schema({
  name: { type: String, required: true },
  fuelType: { type: String }, // Petrol, Diesel, EV, etc.
  transmission: { type: String },
  drivetrain: { type: String },
  seatingCapacity: { type: Number },
  numberOfDoors: { type: Number },
  isDeleted: { type: Boolean, default: false },


  dimensions: {
    length: { type: String },
    width: { type: String },
    height: { type: String },
    wheelbase: { type: String },
    groundClearance: { type: String },
    bootSpace: { type: String },
    fuelTankCapacity: { type: String },
    kerbWeight: { type: String }
  },

  engineSpecs: {
    engineType: { type: String },
    displacement: { type: String },
    maxPower: { type: String },
    maxTorque: { type: String },
    turboCharged: { type: Boolean },
    fuelSupplySystem: { type: String }
  },

  evSpecs: {
    batteryCapacity: { type: String },
    chargingTime: { type: String },
    fastChargingTime: { type: String },
    range: { type: String },
    motorType: { type: String }
  },

  performance: {
    topSpeed: { type: String },
    acceleration: { type: String },
    mileage: { type: String }
  },

  features: {
    comfort: [{ type: String }],
    interior: [{ type: String }],
    exterior: [{ type: String }],
    infotainment: [{ type: String }],
    safety: [{ type: String }],
    convenience: [{ type: String }],
    lighting: [{ type: String }]
  },

  price: {
    exShowroomPrice: { type: Number },
    onRoadPrice: { type: Number },
    maxPrice: { type: Number },
    insuranceCost: { type: Number },
    emiStartFrom: { type: Number }
  },

  colors: [{
    name: { type: String },
    hexCode: { type: String }
  }],

  images: [{
    url: { type: String, required: true },
    isPrimary: { type: Boolean, default: false },
    label: { type: String }
  }],
  videos: [String]
});


// Main Vehicle Schema
const VehicleSchema = new Schema({
  // Basic Info
  name: { type: String, required: true, index: 'text' },
  brandId: { type: Schema.Types.ObjectId, ref: 'Brand', required: true, index: true },
  slug: { type: String, unique: true, index: true },
  modelYear: { type: Number },
  isElectric: { type: Boolean, default: false },
  isHybrid: { type: Boolean, default: false },

  // Classification
  segment: { type: String },
  bodyType: {
    type: String,
    enum: ['SUV', 'Sedan', 'Hatchback', 'MPV', 'Coupe', 'Convertible', 'Pickup', 'Other'],
    index: true
  },
  fuelTypes: [{ type: String }],
  transmissionTypes: [{ type: String }],
  drivetrain: { type: String },
  seatingCapacity: { type: Number },
  numberOfDoors: { type: Number },

  // Embedded Variants
  variants: [VariantSchema],

  // User Interaction Metrics
  ratings: {
    userRatingAvg: { type: Number, default: 0 },
    expertRatingAvg: { type: Number, default: 0 },
    totalUserReviews: { type: Number, default: 0 }
  },
  popularity: {
    views: { type: Number, default: 0 },
    leads: { type: Number, default: 0 },
    shortlists: { type: Number, default: 0 }
  },
  reviews: [{
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    rating: { type: Number },
    comment: { type: String },
    createdAt: { type: Date, default: Date.now }
  }],

  // Availability & Status
  availableInStates: [{ type: String }],
  launchDate: { type: Date },
  discontinuedDate: { type: Date },
  availabilityStatus: {
    type: String,
    enum: ['available', 'out_of_stock', 'discontinued', 'upcoming'],
    default: 'available'
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'upcoming'],
    default: 'active',
    index: true
  },
  isFeatured: { type: Boolean, default: false, index: true },
  isNewLaunch: { type: Boolean, default: false },
  isDeleted: { type: Boolean, default: false },
  isVisible: { type: Boolean, default: true },
  safetyRating: { type: Number, min: 0, max: 5 },

  // Additional Info
  pros: [{ type: String }],
  cons: [{ type: String }],
  faqs: [{
    question: { type: String },
    answer: { type: String }
  }],

  // SEO & Tags
  tags: [{ type: String, index: 'text' }],
  metaTitle: { type: String, index: 'text' },
  metaDescription: { type: String, index: 'text' },
  metaKeywords: [{ type: String }],

  // Timestamps
  insert_date: { type: Date },
  update_date: { type: Date }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});


// Virtuals (Inventory)
VehicleSchema.virtual('inventories', {
  ref: 'Inventory',
  localField: '_id',
  foreignField: 'vehicleId',
});

// Hooks
VehicleSchema.pre('save', function (next) {
  const now = Date.now();
  if (!this.insert_date) this.insert_date = now;
  this.update_date = now;
  if (!this.slug && this.name) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

VehicleSchema.pre('findOneAndUpdate', function (next) {
  this.set({ update_date: Date.now() });
  next();
});

// Compound text index for search
VehicleSchema.index({
  name: 'text',
  tags: 'text',
  metaTitle: 'text',
  metaDescription: 'text'
});

export default model('Vehicle', VehicleSchema);
