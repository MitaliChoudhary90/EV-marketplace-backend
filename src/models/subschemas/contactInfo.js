import { Schema } from 'mongoose';

export const ContactInfoSchema = new Schema({
    email: { type: String },
    phone: { type: String },
    city: { type: String },
    pincode: { type: String }
}, { _id: false });
