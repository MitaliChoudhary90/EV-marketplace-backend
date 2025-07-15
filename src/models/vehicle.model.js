// vehicle.model.js
import { Schema, model } from 'mongoose';

const VehicleSchema = new Schema({
    brandId: { type: Schema.Types.ObjectId, ref: 'Brand', required: true },
    modelName: { type: String, required: true },
    variant: { type: String, required: true },
    price: { type: Number, required: true },
    colors: [{ type: String }],
    features: [{ type: String }],
    brochures: [{ type: String }],
    videos: [{ type: String }],
    images: [{ type: String }]
}, { timestamps: true });

export default model('Vehicle', VehicleSchema);
