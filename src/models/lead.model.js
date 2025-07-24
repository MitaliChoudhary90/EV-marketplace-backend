import { Schema, model } from 'mongoose';

const LeadSchema = new Schema({
    customerName: String,
    phone: String,
    email: String,
    vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle' },
    variantId: { type: Schema.Types.ObjectId, ref: 'Variant' },
    dealerId: { type: Schema.Types.ObjectId, ref: 'Dealer' },
    brandId: { type: Schema.Types.ObjectId, ref: 'Brand' },
    inquiryType: { type: String, enum: ['Test Drive', 'Quote', 'Loan Inquiry'] },
    status: { type: String, enum: ['New', 'Contacted', 'Closed'], default: 'New' },
    insert_date: Number,
    update_date: Number
});

LeadSchema.pre('save', function (next) {
    const now = Date.now();
    if (!this.insert_date) this.insert_date = now;
    this.update_date = now;
    next();
});

LeadSchema.pre('findOneAndUpdate', function (next) {
    this.set({ update_date: Date.now() });
    next();
});

export default model('Lead', LeadSchema);
