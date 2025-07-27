import { Schema, model } from 'mongoose';
import slugify from 'slugify';

const CityPriceSchema = new Schema(
  {
    city: { type: String, required: true },
    price: { type: Number, required: true },
    onRoadPrice: { type: Number },
  },
  { _id: false }
);

const EngineSchema = new Schema(
  {
    engineType: String,
    displacement: String,
    maxPower: String,
    maxTorque: String,
    turboCharged: Boolean,
    fuelSupplySystem: String,
  },
  { _id: false }
);

const EVSchema = new Schema(
  {
    batteryCapacity: String,
    range: String,
    motorType: String,
    chargingTime: String,
    fastChargingTime: String,
  },
  { _id: false }
);

const TransmissionSchema = new Schema(
  {
    type: String,
    gears: Number,
    driveType: String, // FWD/RWD/AWD
  },
  { _id: false }
);

const DimensionsSchema = new Schema(
  {
    length: String,
    width: String,
    height: String,
    wheelbase: String,
    groundClearance: String,
    bootSpace: String,
    kerbWeight: String,
    fuelTankCapacity: String,
  },
  { _id: false }
);

const SafetySchema = new Schema(
  {
    airbags: Number,
    abs: { type: Boolean, default: false },
    esc: { type: Boolean, default: false },
    tractionControl: { type: Boolean, default: false },
    adasLevel: { type: Number, default: 0 }, // 0-3
    ncapRating: Number,
    hillAssist: Boolean,
    tpms: Boolean,
    isofix: Boolean,
  },
  { _id: false }
);

const PriceBreakupSchema = new Schema(
  {
    exShowroomPrice: Number,
    insurance: Number,
    rto: Number,
    tcs: Number,
    otherCharges: Number,
    onRoadPrice: Number,
  },
  { _id: false }
);

const RatingAggregateSchema = new Schema(
  {
    userRatingAvg: { type: Number, default: 0 },
    expertRatingAvg: { type: Number, default: 0 },
    totalUserReviews: { type: Number, default: 0 },
  },
  { _id: false }
);

const VariantSchema = new Schema(
  {
    name: { type: String, required: true },
    fuelType: String,
    transmission: String,
    seatingCapacity: Number,
    drivetrain: String,
    colors: [{ name: String, hexCode: String }],
    features: [String],
    featurePackages: [String],

    // Pricing
    priceBreakup: PriceBreakupSchema,
    cityPrices: [CityPriceSchema],

    // Specs
    engine: EngineSchema,
    ev: EVSchema,
    transmissionSpec: TransmissionSchema,
    dimensions: DimensionsSchema,
    safety: SafetySchema,

    // Availability
    availabilityStatus: {
      type: String,
      enum: ['available', 'out_of_stock', 'discontinued', 'upcoming'],
      default: 'available',
    },

    // Media
    images: [String],
    videos: [String],

    // Popularity
    ratings: RatingAggregateSchema,

    // Audit
    launchDate: Date,
    discontinuedDate: Date,
    isFeatured: { type: Boolean, default: false },
  },
  { _id: true }
);

const VehicleSchema = new Schema(
  {
    // Basic Info
    name: { type: String, required: true, index: 'text' },
    brandId: { type: Schema.Types.ObjectId, ref: 'Brand', required: true, index: true },
    slug: { type: String, unique: true, index: true },
    segment: String, // e.g. "C-Segment"
    bodyType: {
      type: String,
      enum: ['SUV', 'Sedan', 'Hatchback', 'MPV', 'Coupe', 'Convertible', 'Pickup', 'Other'],
      index: true,
    },
    fuelTypes: [String],
    transmissionTypes: [String],
    seatingCapacity: Number,

    // Variants
    variants: [VariantSchema], // All variants embedded here

    // Overall Pricing
    startingPrice: Number, // Min of all variants
    maxPrice: Number,      // Max of all variants

    // Features (general)
    features: {
      comfort: [String],
      interior: [String],
      exterior: [String],
      infotainment: [String],
      safety: [String],
      convenience: [String],
      lighting: [String],
    },

    // Media
    images: [{ url: { type: String, required: true }, isPrimary: { type: Boolean, default: false } }],
    videos: [String],
    brochureUrls: [String],

    // User Interaction
    ratings: RatingAggregateSchema,
    popularity: {
      views: { type: Number, default: 0 },
      leads: { type: Number, default: 0 },
      shortlists: { type: Number, default: 0 },
    },

    // Availability & Status
    availableInStates: [String],
    launchDate: Date,
    discontinuedDate: Date,
    availabilityStatus: {
      type: String,
      enum: ['available', 'out_of_stock', 'discontinued', 'upcoming'],
      default: 'available',
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'upcoming'],
      default: 'active',
      index: true,
    },
    isFeatured: { type: Boolean, default: false, index: true },
    isNewLaunch: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },

    // SEO & Tags
    tags: [String],
    metaTitle: String,
    metaDescription: String,
    metaKeywords: [String],

    // Timestamps
    insert_date: Date,
    update_date: Date,
  },
  { toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Virtual connections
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

// Index for search
VehicleSchema.index({
  name: 'text',
  tags: 'text',
  metaTitle: 'text',
  metaDescription: 'text',
});

export default model('Vehicle', VehicleSchema);
