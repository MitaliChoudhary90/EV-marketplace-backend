import { Schema, model } from 'mongoose';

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

  colors: [{
    _id: false,
    name: { type: String },
    hexCode: { type: String }
  }],

  media: [{
    url: { type: String, required: true },
    isPrimary: { type: Boolean, default: false },
    label: { type: String }
  }],

  vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  
  // ✅ New field to support city-wise pricing (referenced)
  cityPrices: [{
    type: Schema.Types.ObjectId,
    ref: 'CityPrice'
  }],

  insert_date: { type: Number },
  update_date: { type: Number }
});


// Middleware: set epoch-based timestamps
VariantSchema.pre('save', function (next) {
  const now = Date.now();
  if (!this.insert_date) {
    this.insert_date = now;
  }
  this.update_date = now;
  next();
});

VariantSchema.pre('findOneAndUpdate', function (next) {
  this.set({ update_date: Date.now() });
  next();
});

VariantSchema.pre('updateOne', function (next) {
  this.set({ update_date: Date.now() });
  next();
});

VariantSchema.pre('updateMany', function (next) {
  this.set({ update_date: Date.now() });
  next();
});


export default model('Variant', VariantSchema);
