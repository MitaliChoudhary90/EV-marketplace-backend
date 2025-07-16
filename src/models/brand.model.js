import { Schema, model } from 'mongoose';
import { NotificationPreferencesSchema } from './subschemas/notificationPreferences.js';

const BrandSchema = new Schema({
    name: { type: String, required: true },
    logo: { type: String },
    description: { type: String },
    notificationPreferences: { type: NotificationPreferencesSchema },
    insertedDate: { type: Number },
    updatedDate: { type: Number },
});

// Set insertedDate and updatedDate before saving a new brand
BrandSchema.pre('save', function (next) {
    const currentEpochMs = Date.now(); // 13-digit
    if (!this.insertedDate) {
    this.insertedDate = currentEpochMs;
    }
    this.updatedDate = currentEpochMs;
    next();
});

// Set updatedDate when updating an existing brand
BrandSchema.pre('findOneAndUpdate', function (next) {
    const currentEpochMs = Date.now();
    this.set({ updatedDate: currentEpochMs });
    next();
});


export default model('Brand', BrandSchema);
