// review.model.js
import { Schema, model } from 'mongoose';

const ReviewSchema = new Schema({
    vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true }, // Link to vehicle
    variantId: { type: Schema.Types.ObjectId, ref: 'Variant' },                 // Optional: specific variant
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },        // User who added review

    rating: { type: Number, min: 1, max: 5, required: true }, // Overall rating (1–5)
    comfort: { type: Number, min: 1, max: 5, default: 0 },     // Additional ratings
    performance: { type: Number, min: 1, max: 5, default: 0 },
    mileage: { type: Number, min: 1, max: 5, default: 0 },
    valueForMoney: { type: Number, min: 1, max: 5, default: 0 },

    title: { type: String, required: true },                   // Short review title
    comment: { type: String },                                 // Detailed review text
    pros: [String],                                            // Pros list
    cons: [String],                                            // Cons list

    mediaUrls: [String],                                       // Images/Videos uploaded by user
    likes: { type: Number, default: 0 },                       // Upvotes for review

    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' }, // Moderation

    insert_date: { type: Number },
    update_date: { type: Number }
});

// Pre-save Hook (timestamps)
ReviewSchema.pre('save', function (next) {
    const now = Date.now();
    if (!this.insert_date) this.insert_date = now;
    this.update_date = now;
    next();
});

// Pre-update Hook
ReviewSchema.pre('findOneAndUpdate', function (next) {
    this.set({ update_date: Date.now() });
    next();
});

export default model('Review', ReviewSchema);
