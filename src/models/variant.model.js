import { Schema, model } from 'mongoose';

const VariantSchema = new Schema({
    name: { type: String, required: true },
    vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    fuelType: String,
    transmission: String,
    batteryCapacity: String,
    exShowroomPrice: Number,
    features: [String],
    images: [String],
    insert_date: Number,
    update_date: Number
});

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
