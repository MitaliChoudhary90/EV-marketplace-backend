import { Schema } from 'mongoose';

export const ContactInfoSchema = new Schema({
    email: { type: String },
    phone: { type: String }
}, { _id: false });
