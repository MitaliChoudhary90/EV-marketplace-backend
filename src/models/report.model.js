// report.model.js
import { Schema, model } from 'mongoose';

const ReportSchema = new Schema({
    brandId: { type: Schema.Types.ObjectId, ref: 'Brand', required: true },
    reportType: { type: String, enum: ['leads', 'testDrives', 'dealerActivity', 'listingPerformance'], required: true },
    fileUrl: { type: String, required: true },
    generatedAt: { type: Date, default: Date.now }
});

export default model('Report', ReportSchema);

