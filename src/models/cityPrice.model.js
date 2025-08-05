// src/models/cityPrice.model.js
import { Schema, model } from 'mongoose';

const CityPriceSchema = new Schema({
  city: { type: String, required: true, index: true },
  variantId: { type: Schema.Types.ObjectId, ref: 'Variant', required: true, index: true },

  exShowroomPrice: { type: Number },
  rtoCharges: { type: Number },
  insuranceCharges: { type: Number },
  onRoadPrice: { type: Number },

  insert_date: { type: Number },
  update_date: { type: Number }
});

// Hooks for timestamps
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
