import { user as User } from '../models/index.js';
import { ROLES } from '../constants/roles.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import LoginHistory from '../models/loginHistory.model.js';

dotenv.config();

// ✅ Create Regular User
const createUser = async (data, creatorId = null) => {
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

  const newUser = new User({
    ...data,
    email,
    phone,
    role: data.role || ROLES.USER,
    status: data.status || 'active',
    insert_date: Math.floor(Date.now() / 1000),
    insert_by: creatorId || null,
  });

  return await newUser.save();
};

// ✅ Create Sub Admin
const createSubAdmin = async (data, creatorId) => {
  const email = data.email?.toLowerCase().trim();
  const phone = data.phone?.trim();

  if (!email || !data.password) {
    throw Object.assign(new Error('Email and password are required'), { statusCode: 400 });
  }

  const existingEmail = await User.findOne({ email });
  if (existingEmail) {
    throw Object.assign(new Error('User with this email already exists'), { statusCode: 400 });
  }

  const subAdmin = new User({
    ...data,
    email,
    phone,
    role: ROLES.SUB_ADMIN || 'sub-admin', // ✅ Force role
    insert_date: Math.floor(Date.now() / 1000),
    insert_by: creatorId || null,
    assignedBy: creatorId || null,
  });

  return await subAdmin.save();
};

// ✅ Get All Users
const getAllUsers = async () => {
  return await User.find();
};

// ✅ Get Single User
const getUserById = async (id) => {
  return await User.findById(id);
};

// ✅ Update User
const updateUser = async (id, data, updaterId = null) => {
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

  const updatePayload = {
    ...data,
    email,
    phone,
    update_date: Math.floor(Date.now() / 1000),
    update_by: updaterId || null,
  };

  return await User.findByIdAndUpdate(id, updatePayload, {
    new: true,
    runValidators: true,
  });
};

// ✅ Delete User
const deleteUser = async (id) => {
  return await User.findByIdAndDelete(id);
};

// ✅ Login with JWT and history logging
const loginUser = async (email, password, metadata = {}) => {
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

  await LoginHistory.create({
    userId: user._id,
    ipAddress: metadata.ip || 'unknown',
    userAgent: metadata.userAgent || 'unknown',
    loginTime: Math.floor(Date.now() / 1000),
  });

  return {
    status: 'success',
    message: 'Login successful',
    token,
    user: {
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      status: user.status,
    },
  };
};

// ✅ Login History
const getLoginHistory = async (userId) => {
  return await LoginHistory.find({ userId }).sort({ loginTime: -1 });
};

// ✅ Export All
export const userService = {
  createUser,
  createSubAdmin,
  loginUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getLoginHistory,
};
