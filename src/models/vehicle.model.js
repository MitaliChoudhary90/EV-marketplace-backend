import { Schema, model } from 'mongoose';

const VehicleSchema = new Schema({
    // Basic Info
    name: { type: String, required: true }, // e.g., "BMW iX"
    brandId: { type: Schema.Types.ObjectId, ref: 'Brand', required: true }, // Link to Brand

    // Specifications
    bodyType: { type: String, enum: ['SUV', 'Sedan', 'Hatchback', 'MPV', 'Coupe', 'Convertible', 'Pickup', 'Other'] },
    fuelTypes: [String],           // e.g., ['Petrol', 'Diesel', 'Electric']
    transmissionTypes: [String],   // e.g., ['Manual', 'Automatic']
    seatingCapacity: { type: Number },
    mileage: { type: String },     // e.g., '15 kmpl' or '450 km/charge' for EVs

    // Media & Content
    features: [String],            // e.g., ['Sunroof', 'ABS', 'Airbags']
    brochureUrls: [String],        // URLs for PDF brochures
    mediaUrls: [String],           // Images or videos of the car

    // Pricing
    startingPrice: { type: Number }, // Minimum price across all variants
    maxPrice: { type: Number },      // Maximum price across all variants
    exShowroomMin: Number,
    exShowroomMax: Number,

    // Timestamps
    insert_date: Number,
    update_date: Number
}, {
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// ===== VIRTUAL RELATIONS =====

// Link all variants of this vehicle
VehicleSchema.virtual('variants', {
    ref: 'Variant',
    localField: '_id',
    foreignField: 'vehicleId'
});

// Link all inventory records for this vehicle
VehicleSchema.virtual('inventories', {
    ref: 'Inventory',
    localField: '_id',
    foreignField: 'vehicleId'
});

// Pre-save Hook
VehicleSchema.pre('save', function (next) {
    const now = Date.now();
    if (!this.insert_date) this.insert_date = now;
    this.update_date = now;
    next();
});

// Pre-update Hook
VehicleSchema.pre('findOneAndUpdate', function (next) {
    this.set({ update_date: Date.now() });
    next();
});

export default model('Vehicle', VehicleSchema);
