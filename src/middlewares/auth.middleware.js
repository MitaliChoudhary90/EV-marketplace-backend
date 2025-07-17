import jwt from 'jsonwebtoken';
import { user as User } from '../models/index.js';

/**
 * Middleware to validate user authentication using HttpOnly JWT from cookies
 */
const userValidate = async (req, res, next) => {
  try {
    const token = req.cookies?.token; // ✅ Read token from cookie

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: No token found in cookies',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Invalid token user',
      });
    }

    req.user = user; // Attach user to request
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
