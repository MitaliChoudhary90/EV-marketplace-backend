import { Schema, model } from 'mongoose';

const VehicleSchema = new Schema({
    name: { type: String, required: true },
    brandId: { type: Schema.Types.ObjectId, ref: 'Brand', required: true },
    bodyType: String,
    fuelTypes: [String],
    transmissionTypes: [String],
    features: [String],
    brochureUrls: [String],
    mediaUrls: [String],
    insert_date: Number,
    update_date: Number
});

VehicleSchema.pre('save', function (next) {
    const now = Date.now();
    if (!this.insert_date) this.insert_date = now;
    this.update_date = now;
    next();
});

VehicleSchema.pre('findOneAndUpdate', function (next) {
    this.set({ update_date: Date.now() });
    next();
});

export default model('Vehicle', VehicleSchema);
