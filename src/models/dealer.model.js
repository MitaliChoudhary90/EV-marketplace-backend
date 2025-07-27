import { Schema, model } from 'mongoose';
import { ContactInfoSchema } from './subschemas/contactInfo.js';
import { PerformanceSchema } from './subschemas/performance.js';

const DealerSchema = new Schema({
    brandId: { type: Schema.Types.ObjectId, ref: 'Brand', required: true },
    dealerName: { type: String, required: true },
    contactInfo: { type: ContactInfoSchema },
    status: { type: String, enum: ['active', 'suspended'], default: 'active' },
    performance: { type: PerformanceSchema },

    // 🌍 GeoJSON location for nearby search
    location: {
        type: {
            type: String,
            enum: ['Point'],
            default: 'Point',
        },
        coordinates: {
            type: [Number], // [longitude, latitude]
            required: true,
        },
    },

    insert_date: { type: Number },
    update_date: { type: Number },
});

// 2dsphere index for geospatial queries
DealerSchema.index({ location: '2dsphere' });

// Auto-manage timestamps
DealerSchema.pre('save', function (next) {
    const currentEpoch = Date.now();
    if (!this.insert_date) {
        this.insert_date = currentEpoch;
    }
    this.update_date = currentEpoch;
    next();
});

DealerSchema.pre('findOneAndUpdate', function (next) {
    const currentEpoch = Date.now();
    this.set({ update_date: currentEpoch });
    next();
});

export default model('Dealer', DealerSchema);
