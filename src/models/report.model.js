import { Schema, model } from 'mongoose';

const ReportSchema = new Schema({
    reportType: { 
        type: String, 
        enum: ['Leads', 'DealerActivity', 'TestDrive', 'OfferPerformance', 'PriceChange', 'Custom'], 
        required: true 
    },
    generatedBy: { type: Schema.Types.ObjectId, ref: 'User' }, // Admin/Brand Manager who generated the report

    parameters: Schema.Types.Mixed, // Store filters used (e.g., date range, brand, city)

    data: Schema.Types.Mixed, // Can hold JSON, arrays, charts data etc.

    generatedAt: { type: Date, default: Date.now },

    insert_date: Number,
    update_date: Number
});

ReportSchema.pre('save', function (next) {
    const now = Date.now();
    if (!this.insert_date) this.insert_date = now;
    this.update_date = now;
    next();
});

ReportSchema.pre('findOneAndUpdate', function (next) {
    this.set({ update_date: Date.now() });
    next();
});

export default model('Report', ReportSchema);
