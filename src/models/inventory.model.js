import { Schema, model } from 'mongoose';

const InventorySchema = new Schema({
    dealerId: { type: Schema.Types.ObjectId, ref: 'Dealer', required: true },
    vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    variantId: { type: Schema.Types.ObjectId, ref: 'Variant', required: true },
    onRoadPrice: Number,
    city: String,
    stockAvailable: Boolean,
    colorOptions: [String],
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
