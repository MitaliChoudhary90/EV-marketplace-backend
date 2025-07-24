import { Schema, model } from 'mongoose';

const OfferSchema = new Schema({
    title: String,
    type: String,
    amount: Number,
    brandId: { type: Schema.Types.ObjectId, ref: 'Brand' },
    dealerIds: [{ type: Schema.Types.ObjectId, ref: 'Dealer' }],
    applicableVehicles: [{ type: Schema.Types.ObjectId, ref: 'Vehicle' }],
    applicableVariants: [{ type: Schema.Types.ObjectId, ref: 'Variant' }],
    startDate: Date,
    endDate: Date,
    insert_date: Number,
    update_date: Number
});

OfferSchema.pre('save', function (next) {
    const now = Date.now();
    if (!this.insert_date) this.insert_date = now;
    this.update_date = now;
    next();
});

OfferSchema.pre('findOneAndUpdate', function (next) {
    this.set({ update_date: Date.now() });
    next();
});

export default model('Offer', OfferSchema);
