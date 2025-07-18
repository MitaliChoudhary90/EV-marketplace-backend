// // analytics.model.js
import { Schema, model } from 'mongoose';

const AnalyticsSchema = new Schema({
    brandId: { type: Schema.Types.ObjectId, ref: 'Brand', required: true },
    mostViewedModels: [{ type: String }],
    topDealersByLeads: [{ type: String }],
    conversionRates: { type: Number, default: 0 },
    date: { type: Date, default: Date.now }
});

export default model('Analytics', AnalyticsSchema);


