import { Schema, model } from 'mongoose';

const AnalyticsSchema = new Schema({
    entityType: { 
        type: String, 
        enum: ['Vehicle', 'Variant', 'Dealer', 'Brand', 'Offer', 'Lead'], 
        required: true 
    },
    entityId: { type: Schema.Types.ObjectId }, // Refers to the specific entity being tracked

    views: { type: Number, default: 0 },
    leadsGenerated: { type: Number, default: 0 },
    testDrivesBooked: { type: Number, default: 0 },
    conversionRate: { type: Number, default: 0 }, // e.g., leads/views * 100

    date: { type: Date, default: Date.now }, // Track per day, month, etc.

    insert_date: Number,
    update_date: Number
});

AnalyticsSchema.pre('save', function (next) {
    const now = Date.now();
    if (!this.insert_date) this.insert_date = now;
    this.update_date = now;
    next();
});

AnalyticsSchema.pre('findOneAndUpdate', function (next) {
    this.set({ update_date: Date.now() });
    next();
});

export default model('Analytics', AnalyticsSchema);
