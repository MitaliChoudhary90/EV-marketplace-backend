// src/models/cityPrice.model.js
import { Schema, model } from 'mongoose';

const CityPriceSchema = new Schema(
  {
    city: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
    variantId: {
      type: Schema.Types.ObjectId,
      ref: 'Variant',
      required: true,
      index: true,
    },

    // Pricing Details
    exShowroomPrice: { type: Number, required: true },
    rtoCharges: { type: Number, default: 0 },
    insuranceCharges: { type: Number, default: 0 },
    onRoadPrice: { type: Number }, // Can be auto-calculated if needed

    // Optional fields for future use
    stock: { type: Number, default: 0 }, // you can remove if not using now
    currency: { type: String, default: 'INR' }, // useful if you expand to multi-currency

    // Epoch timestamps
    insert_date: { type: Number },
    update_date: { type: Number }
  },
  {
    versionKey: false,
  }
);

// Automatically update timestamps
CityPriceSchema.pre('save', function (next) {
  const now = Date.now();
  if (!this.insert_date) this.insert_date = now;
  this.update_date = now;

  // Optional: auto-calculate onRoadPrice if not provided
  if (this.isModified('exShowroomPrice') || this.isModified('rtoCharges') || this.isModified('insuranceCharges')) {
    this.onRoadPrice =
      (this.exShowroomPrice || 0) +
      (this.rtoCharges || 0) +
      (this.insuranceCharges || 0);
  }

  next();
});

CityPriceSchema.pre('findOneAndUpdate', function (next) {
  this.set({ update_date: Date.now() });

  // Optional: if price fields are being updated, auto-recalculate onRoadPrice
  const update = this.getUpdate();
  if (
    update.exShowroomPrice !== undefined ||
    update.rtoCharges !== undefined ||
    update.insuranceCharges !== undefined
  ) {
    const ex = update.exShowroomPrice || 0;
    const rto = update.rtoCharges || 0;
    const ins = update.insuranceCharges || 0;
    update.onRoadPrice = ex + rto + ins;
    this.set(update);
  }

  next();
});

export default model('CityPrice', CityPriceSchema);
