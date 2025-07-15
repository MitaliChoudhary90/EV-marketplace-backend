import { Schema } from 'mongoose';

export const PerformanceSchema = new Schema({
    leadsGenerated: { type: Number, default: 0 },
    conversions: { type: Number, default: 0 },
    avgResponseTime: { type: Number, default: 0 }
}, { _id: false });
