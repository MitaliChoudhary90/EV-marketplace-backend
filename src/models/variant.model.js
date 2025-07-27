import { Schema, model } from 'mongoose';

/* ------------------------ Embedded (spec) sub-schemas ----------------------- */

const EngineSchema = new Schema(
  {
    displacement: Number,       // cc
    power: Number,              // PS/HP
    torque: Number,             // Nm
    cylinders: Number,
    configuration: String,      // e.g., Inline-4
    fuelSystem: String,
    emissionStandard: String,   // e.g., BS6, Euro 6
  },
  { _id: false }
);

const EVSchema = new Schema(
  {
    batteryCapacity: Number,     // kWh
    motorPower: Number,          // kW
    motorTorque: Number,         // Nm
    range: Number,               // km (ARAI/claimed)
    fastChargingTime: Number,    // minutes to XX%
    normalChargingTime: Number,  // hours
    chargerType: String,         // CCS2, Type2, etc.
  },
  { _id: false }
);

const TransmissionSchema = new Schema(
  {
    type: String,                // MT, AT, AMT, DCT, CVT
    gears: Number,
    driveType: String,           // FWD, RWD, AWD
  },
  { _id: false }
);

const DimensionsSchema = new Schema(
  {
    length: Number,           // mm
    width: Number,            // mm
    height: Number,           // mm
    wheelbase: Number,        // mm
    groundClearance: Number,  // mm
    bootSpace: Number,        // liters
    kerbWeight: Number,       // kg
    turningRadius: Number,    // meters
  },
  { _id: false }
);

const SuspensionBrakesSchema = new Schema(
  {
    frontSuspension: String,
    rearSuspension: String,
    frontBrakes: String, // Disc/Drum/Ventilated
    rearBrakes: String,
    steeringType: String, // Power/Electric
    tyreSize: String,     // e.g., 215/60 R16
    wheelSize: String,    // inch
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

const WarrantySchema = new Schema(
  {
    standardYears: Number,
    standardKm: Number,
    batteryYears: Number,
    batteryKm: Number,
    extendedWarrantyAvailable: { type: Boolean, default: false },
  },
  { _id: false }
);

const MediaSchema = new Schema(
  {
    images: [String],
    videos: [String],
    brochureUrls: [String],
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

const PopularitySchema = new Schema(
  {
    views: { type: Number, default: 0 },
    leads: { type: Number, default: 0 },
    shortlists: { type: Number, default: 0 },
  },
  { _id: false }
);

const SeoSchema = new Schema(
  {
    slug: { type: String, index: true, unique: true, sparse: true },
    metaTitle: String,
    metaDescription: String,
    keywords: [String],
  },
  { _id: false }
);

/* ------------------------------ Variant schema ------------------------------ */

const VariantSchema = new Schema(
  {
    // Core
    name: { type: String, required: true, index: true }, // e.g., "ZX(O) AT", "Premium", etc.
    vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true, index: true },

    // (Optional but useful) denormalize brandId for faster brand-level filtering
    brandId: { type: Schema.Types.ObjectId, ref: 'Brand', index: true },

    fuelType: { type: String, index: true }, // Petrol, Diesel, CNG, EV, Hybrid
    transmission: { type: String, index: true }, // Manual, Automatic, etc.
    seatingCapacity: Number,
    drivetrain: String, // FWD/RWD/AWD

    // New Fields
    launchDate: Date,
    discontinuedDate: Date,
    mileage: { type: Number, default: 0 }, // km/l or km/charge
    isFeatured: { type: Boolean, default: false },
    priorityRank: { type: Number, default: 0 },

    // Pricing (base); city-level on-road prices live in CityPrice collection
    exShowroomPrice: { type: Number, index: true },
    priceBreakup: PriceBreakupSchema,

    // Colors / Features
    colors: [String],
    features: [String],
    featurePackages: [String], // e.g., "Tech Pack", "Safety Pack"

    // Specs
    engine: EngineSchema,
    ev: EVSchema,
    transmissionSpec: TransmissionSchema,
    dimensions: DimensionsSchema,
    suspensionBrakes: SuspensionBrakesSchema,
    safety: SafetySchema,
    warranty: WarrantySchema,

    // Content
    media: MediaSchema,
    seo: SeoSchema,
    tags: [String],

    // Aggregations
    ratings: RatingAggregateSchema,
    popularity: PopularitySchema,

    // Status / meta
    availabilityStatus: {
      type: String,
      enum: ['available', 'out_of_stock', 'discontinued', 'upcoming'],
      default: 'available',
      index: true,
    },
    isElectric: { type: Boolean, default: false },

    // Audit
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },

    // Misc
    notes: String,

    insert_date: Number,
    update_date: Number,
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

/* ------------------------------ Virtual relations --------------------------- */

VariantSchema.virtual('cityPrices', {
  ref: 'CityPrice',
  localField: '_id',
  foreignField: 'variantId',
});

VariantSchema.virtual('inventories', {
  ref: 'Inventory',
  localField: '_id',
  foreignField: 'variantId',
});

VariantSchema.virtual('offers', {
  ref: 'Offer',
  localField: '_id',
  foreignField: 'applicable_variants',
});

VariantSchema.virtual('leads', {
  ref: 'Lead',
  localField: '_id',
  foreignField: 'variantId',
});

VariantSchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'variantId',
});

VariantSchema.virtual('analytics', {
  ref: 'Analytics',
  localField: '_id',
  foreignField: 'variantId',
  justOne: true,
});

/* --------------------------------- Indexes --------------------------------- */

VariantSchema.index(
  { name: 'text', tags: 'text', 'seo.slug': 'text' },
  { name: 'variant_text_index' }
);

VariantSchema.index({ vehicleId: 1, exShowroomPrice: 1 });
VariantSchema.index({ brandId: 1, fuelType: 1, transmission: 1 });

/* --------------------------------- Hooks ----------------------------------- */

VariantSchema.pre('save', function (next) {
  const now = Date.now();
  if (!this.insert_date) this.insert_date = now;
  this.update_date = now;
  next();
});

VariantSchema.pre('findOneAndUpdate', function (next) {
  this.set({ update_date: Date.now() });
  next();
});

export default model('Variant', VariantSchema);
