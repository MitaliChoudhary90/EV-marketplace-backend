import { Schema, model } from 'mongoose';
import { ContactInfoSchema } from './subschemas/contactInfo.js';
import { PerformanceSchema } from './subschemas/performance.js';

const BrandSchema = new Schema({
    name: { type: String, required: true },
    logo: { type: String },
    description: { type: String },
    website: { type: String },

    contactInfo: { type: ContactInfoSchema },   // Added Contact Info

    performance: { type: PerformanceSchema },    // Added Performance Info

    settings: {
        profileVisibility: { type: Boolean, default: true },
        notificationPreferences: {
            email: { type: Boolean, default: true },
            sms: { type: Boolean, default: false }
        }
    },

    insert_date: { type: Number },
    update_date: { type: Number }
});

// Pre-save Hook (for timestamps)
BrandSchema.pre('save', function (next) {
    const now = Date.now();
    if (!this.insert_date) this.insert_date = now;
    this.update_date = now;
    next();
});

// Pre-update Hook (for timestamps)
BrandSchema.pre('findOneAndUpdate', function (next) {
    this.set({ update_date: Date.now() });
    next();
});

export default model('Brand', BrandSchema);
