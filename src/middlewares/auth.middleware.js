import jwt from 'jsonwebtoken';
import { user as User } from '../models/index.js';
import SuperAdmin from '../models/superAdmin.model.js';

/**
 * Middleware to validate user authentication using HttpOnly JWT from cookies
 * Supports multiple JWT secrets for different roles (e.g. superadmin)
 */

const userValidate = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: No token found in cookies',
      });
    }

    let decoded;

    // Try user token verification
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      // Try superadmin token verification
      try {
        decoded = jwt.verify(token, process.env.SUPERADMIN_JWT_SECRET);
      } catch {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized: Invalid or expired token',
        });
      }
    }

    // Now fetch user based on role from token payload or separate tries
    let user;

    if (decoded.role === 'superadmin') {
      user = await SuperAdmin.findById(decoded.id);
    } else {
      user = await User.findById(decoded.id);
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Invalid token user',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Invalid or expired token',
    });
  }
};


/**
 * Middleware to restrict access to certain user roles
 * @param {Array} roles - Allowed roles (e.g., ['admin', 'superadmin'])
 */
const requireRole = (roles = []) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Insufficient permissions',
      });
    }
    next();
  };
};

export { userValidate, requireRole };
