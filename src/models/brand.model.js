import { Schema, model } from 'mongoose';
import { NotificationPreferencesSchema } from './subschemas/notificationPreferences.js';

const BrandSchema = new Schema({
    name: { type: String, required: true },
    logo: { type: String },
    description: { type: String },
    notificationPreferences: { type: NotificationPreferencesSchema },
    createdAt: { type: Date, default: Date.now }
});

export default model('Brand', BrandSchema);
