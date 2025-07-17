import { Schema, model } from 'mongoose';

const VehicleSchema = new Schema({
    brandId: { type: Schema.Types.ObjectId, ref: 'Brand', required: true },
    modelName: { type: String, required: true },
    variant: { type: String, required: true },
    price: { type: Number, required: true },
    colors: [String],
    features: [String],
    brochures: [String],   // URLs to brochures
    videos: [String],      // URLs to videos
    images: [String],
    insertedDate: { type: Number },
    updatedDate: { type: Number }
});

// Pre-hooks to handle 13-digit epoch timestamps
VehicleSchema.pre('save', function (next) {
    const currentEpoch = Date.now();
    if (!this.insertedDate) {
        this.insertedDate = currentEpoch;
    }
    this.updatedDate = currentEpoch;
    next();
});

VehicleSchema.pre('findOneAndUpdate', function (next) {
    const currentEpoch = Date.now();
    this.set({ updatedDate: currentEpoch });
    next();
});

export default model('Vehicle', VehicleSchema);
