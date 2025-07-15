import { user as User } from '../models/index.js';
import { ROLES } from '../constants/roles.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

// ✅ Create User
const createUser = async (data) => {
  const email = data.email?.toLowerCase().trim();
  const phone = data.phone?.trim();

  if (!email || !data.password) {
    throw Object.assign(new Error('Email and password are required'), { statusCode: 400 });
  }

  const existingEmail = await User.findOne({ email });
  if (existingEmail) {
    throw Object.assign(new Error('User with this email already exists'), { statusCode: 400 });
  }

  if (phone) {
    const existingPhone = await User.findOne({ phone });
    if (existingPhone) {
      throw Object.assign(new Error('User with this phone number already exists'), { statusCode: 400 });
    }
  }

  // No manual bcrypt.hash here — handled by Mongoose middleware
  const newUser = new User({
    ...data,
    email,
    phone,
    role: data.role || ROLES.USER,
    status: data.status || 'active'
  });

  return await newUser.save();
};

// ✅ Get All Users
const getAllUsers = async () => {
  return await User.find();
};

// ✅ Get User by ID
const getUserById = async (id) => {
  return await User.findById(id);
};

// ✅ Update User
const updateUser = async (id, data) => {
  const email = data.email?.toLowerCase().trim();
  const phone = data.phone?.trim();

  if (email) {
    const existingEmail = await User.findOne({ email, _id: { $ne: id } });
    if (existingEmail) {
      throw Object.assign(new Error('Email is already in use'), { statusCode: 400 });
    }
  }

  if (phone) {
    const existingPhone = await User.findOne({ phone, _id: { $ne: id } });
    if (existingPhone) {
      throw Object.assign(new Error('Phone number is already in use'), { statusCode: 400 });
    }
  }

  return await User.findByIdAndUpdate(
    id,
    { ...data, email, phone },
    { new: true, runValidators: true }
  );
};

// ✅ Delete User
const deleteUser = async (id) => {
  return await User.findByIdAndDelete(id);
};

// ✅ Login User
const loginUser = async (email, password) => {


  if (!email || !password) {
    throw Object.assign(new Error('Email and password are required'), { statusCode: 400 });
  }

  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
  }

 
  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
  }

  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );


  return {
    status: 'success',
    message: 'Login successful',
    token,
   
  };
};

// ✅ Exports
export const userService = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  loginUser
};

export { loginUser };
