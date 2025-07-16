import { Schema, model } from 'mongoose';
import { ContactInfoSchema } from './subschemas/contactInfo.js';
import { PerformanceSchema } from './subschemas/performance.js';

const DealerSchema = new Schema({
    brandId: { type: Schema.Types.ObjectId, ref: 'Brand', required: true },
    dealerName: { type: String, required: true },
    contactInfo: { type: ContactInfoSchema },
    status: { type: String, enum: ['active', 'suspended'], default: 'active' },
    performance: { type: PerformanceSchema },
    insertedDate: { type: Number },
    updatedDate: { type: Number }
});

DealerSchema.pre('save', function (next) {
    const currentEpoch = Date.now(); // 13-digit milliseconds
    if (!this.insertedDate) {
        this.insertedDate = currentEpoch;
    }
    this.updatedDate = currentEpoch;
    next();
});

DealerSchema.pre('findOneAndUpdate', function (next) {
    const currentEpoch = Date.now();
    this.set({ updatedDate: currentEpoch });
    next();
});



export default model('Dealer', DealerSchema);
