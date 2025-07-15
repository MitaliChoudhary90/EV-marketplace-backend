import { Schema } from 'mongoose';

export const NotificationPreferencesSchema = new Schema({
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: false }
}, { _id: false });

