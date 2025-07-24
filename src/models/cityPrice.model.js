import { Schema, model } from 'mongoose';

const CityPriceSchema = new Schema({
    city: String,
    variantId: { type: Schema.Types.ObjectId, ref: 'Variant' },
    exShowroomPrice: Number,
    rtoCharges: Number,
    insuranceCharges: Number,
    onRoadPrice: Number,
    insert_date: Number,
    update_date: Number
});

CityPriceSchema.pre('save', function (next) {
    const now = Date.now();
    if (!this.insert_date) this.insert_date = now;
    this.update_date = now;
    next();
});

CityPriceSchema.pre('findOneAndUpdate', function (next) {
    this.set({ update_date: Date.now() });
    next();
});

export default model('CityPrice', CityPriceSchema);
