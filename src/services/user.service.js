import { user as User } from '../models/index.js';
import { ROLES } from '../constants/roles.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import LoginHistory from '../models/loginHistory.model.js';
import SuperAdmin from '../models/superAdmin.model.js';
dotenv.config();

const register = async (data, creatorId = null) => {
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
    role: ROLES.ADMIN || 'subadmin',
    insert_date: Math.floor(Date.now() / 1000),
    insert_by: creatorId || null,
    assignedBy: creatorId || null,
  });

  return await subAdmin.save();
};

 const superAdminLogin = async (email, password, metadata = {}) => {
    if (!email || !password) {
      throw Object.assign(new Error('Email and password are required'), { statusCode: 400 });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await SuperAdmin.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
    }
    const token = jwt.sign(
      { id: user._id, role: 'superadmin' },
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
        role: 'superadmin',
      },
    };
  }

const getAllUsers = async (search = '', page = 1, limit = 10) => {
  const query = {
    $or: [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { role: { $regex: search, $options: 'i' } },
    ],
  };

  // Only add phone regex if `search` is numeric
  if (!isNaN(search)) {
    query.$or.push({
      phone: Number(search) // ✅ Cast search to Number for numeric fields
    });
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const users = await User.find(query)
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ insert_date: -1 });

  const total = await User.countDocuments(query);

  return { users, total };
};

const getUserById = async (id) => {
  return await User.findById(id);
};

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

const deleteUser = async (id) => {
  return await User.findByIdAndDelete(id);
};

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
   
  };
};

const getLoginHistory = async ({ userId, search, page, limit, from, to }) => {
  const query = { userId };

  if (search) {
    const regex = new RegExp(search, 'i');
    query.data = regex; 
  }

  if (from || to) {
    query.loginTime = {};
    if (from) query.loginTime.$gte = new Date(from);
    if (to) query.loginTime.$lte = new Date(to);
  }

  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    LoginHistory.find(query)
      .sort({ loginTime: -1 })
      .skip(skip)
      .limit(limit),
    LoginHistory.countDocuments(query),
  ]);

  return {
    total,
    page,
    limit,
    data,
  };
};
export const userService = {
  register,
  createSubAdmin,
  loginUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getLoginHistory,
  superAdminLogin
};
