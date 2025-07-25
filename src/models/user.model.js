import { Schema, model } from 'mongoose';
import bcrypt from 'bcrypt';
import { ROLES } from '../constants/roles.js'; // ['admin', 'user']

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 3,
      select: false,
    },

    phone: {
      type: Number,
      trim: true,
      minlength: 10,
      maxlength: 15,
    },

    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.USER,
      required: true,
    },


    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended'],
      default: 'active',
    },

    assignedBy: {
      type: Schema.Types.ObjectId,
      ref: 'Admin',
    },

    insert_date: {
      type: Number,
      default: () => Date.now(), // epoch (ms)
    },

    update_date: {
      type: Number, // epoch (ms)
    },

    insert_by: {
      type: Schema.Types.ObjectId,
      ref: 'Admin',
    },

    update_by: {
      type: Schema.Types.ObjectId,
      ref: 'Admin',
    },
  },
  {
    timestamps: false, 
  }
);

userSchema.pre('save', async function (next) {
  try {
    if (this.isModified('email')) {
      this.email = this.email.toLowerCase();
    }

    if (this.isModified('password') || this.isNew) {
      this.password = await bcrypt.hash(this.password, 10);
    }

    next();
  } catch (err) {
    next(err);
  }
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) {
    throw new Error('Password not selected in query');
  }
  return await bcrypt.compare(candidatePassword, this.password);
};

export default model('User', userSchema);
