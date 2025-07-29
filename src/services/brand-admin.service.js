// src/services/brand.service.js
import jwt from 'jsonwebtoken';
import brandAminSchemas from '../models/brand-admin.model.js';

const createBrand = async (brandData) => {
  const existingBrand = await brandAminSchemas.findOne({ name: brandData.name });
  if (existingBrand) {
    throw new Error('brandAminSchemas already exists');
  }

  const newBrand = new brandAminSchemas(brandData);
  return await newBrand.save();
};

const getAllBrands = async ({ search = '', page = 1, limit = 10 }) => {
  page = Number(page);
  limit = Number(limit);
  const skip = (page - 1) * limit;

  const query = {};

  if (search) {
    const searchRegex = new RegExp(search, 'i');
    query.$or = [
      { name: searchRegex },
      { email: searchRegex },
      { brandCode: searchRegex },
      { category: searchRegex },
      { status: searchRegex },
    ];
  }

  const [brands, total] = await Promise.all([
    brandAminSchemas.find(query).skip(skip).limit(limit).sort({ insert_date: -1 }),
    brandAminSchemas.countDocuments(query),
  ]);

  return {
    data: brands,
    totalItems: total,
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    pageSize: limit,
  };
};



// ✅ brandAminSchemas Login
const loginAdminBrand = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const brand = await brandAminSchemas.findOne({ email });

    if (!brand) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // ✅ Use method from the model
    const isMatch = await brand.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // ✅ Create JWT
    const token = jwt.sign(
      {
        id: brand._id,
        role: 'brand',
        name: brand.name,
      },
      process.env.BRAND_JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || '1d',
      }
    );

    // ✅ Send token in cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        brand: {
          id: brand._id,
          name: brand.name,
          email: brand.email,
          status: brand.status,
          role: brand.role, 
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Login failed',
    });
  }
};

const getBrandById = async (id) => {
  return await brandAminSchemas.findById(id);
};

const updateBrandById = async (id, updateData) => {
  updateData.update_date = Date.now();
  return await brandAminSchemas.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });
};

const deleteBrandById = async (id) => {
  return await brandAminSchemas.findByIdAndDelete(id);
};

export const BrandAdminService = {
  createBrand,
  getAllBrands,
  loginAdminBrand,
  getBrandById,
  updateBrandById,
  deleteBrandById,
};
