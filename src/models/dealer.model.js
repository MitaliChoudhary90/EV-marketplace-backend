import { Schema, model } from 'mongoose';
import { ContactInfoSchema } from './subschemas/contactInfo.js';
import { PerformanceSchema } from './subschemas/performance.js';

const DealerSchema = new Schema({
    brandId: { type: Schema.Types.ObjectId, ref: 'Brand', required: true },
    dealerName: { type: String, required: true },
    contactInfo: { type: ContactInfoSchema },
    status: { type: String, enum: ['active', 'suspended'], default: 'active' },
    performance: { type: PerformanceSchema }
}, { timestamps: true });

export default model('Dealer', DealerSchema);
