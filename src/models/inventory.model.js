import { Schema, model } from 'mongoose';

const InventorySchema = new Schema({
    dealer: { type: Schema.Types.ObjectId, ref: 'Dealer', required: true },
    vehicle: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    variant: { type: Schema.Types.ObjectId, ref: 'Variant' }, // optional, if variant-specific stock
    city: { type: String, required: true }, // location-specific
    price: { type: Number, required: true },
    stockAvailable: { type: Boolean, default: true },
    stockCount: { type: Number, default: 1 },
    offer: { type: Schema.Types.ObjectId, ref: 'Offer' }, // optional offer linked
    insert_date: Number,
    update_date: Number
});

InventorySchema.pre('save', function (next) {
    const now = Date.now();
    if (!this.insert_date) this.insert_date = now;
    this.update_date = now;
    next();
});

InventorySchema.pre('findOneAndUpdate', function (next) {
    this.set({ update_date: Date.now() });
    next();
});

export default model('Inventory', InventorySchema);
