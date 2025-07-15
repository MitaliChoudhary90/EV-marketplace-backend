// lead.model.js
import { Schema, model } from 'mongoose';

const LeadSchema = new Schema({
    userName: { type: String, required: true },
    userPhone: { type: String, required: true },
    city: { type: String, required: true },
    interestedIn: { type: String, required: true },
    leadType: { type: String, enum: ['quote', 'testDrive'], required: true },
    assignedDealer: { type: Schema.Types.ObjectId, ref: 'Dealer' },
    status: { type: String, enum: ['new', 'followed-up', 'converted', 'closed'], default: 'new' },
    createdAt: { type: Date, default: Date.now }
});

export default model('Lead', LeadSchema);
