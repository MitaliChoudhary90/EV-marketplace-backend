// src/models/loginHistory.model.js
import { Schema, model } from 'mongoose';

const loginHistorySchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  ipAddress: {
    type: String,
    required: true,
  },
  userAgent: {
    type: String,
  },
  loginTime: {
    type: Number, // Epoch time
    default: () => Date.now(),
  },
});

export default model('LoginHistory', loginHistorySchema);
