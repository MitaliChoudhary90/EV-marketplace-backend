import { userService } from '../services/user.service.js';

// ✅ Create Regular User
const createUser = async (req, res, next) => {
  try {
    const creatorId = req.user?._id || null;
    const user = await userService.createUser(req.body, creatorId);
    res.status(201).json({ success: true, message: 'User created', data: user });
  } catch (error) {
    next(error);
  }
};

// ✅ Create Sub Admin
const createSubAdmin = async (req, res, next) => {
  try {
    const creatorId = req.user?._id || null;
    const subAdmin = await userService.createSubAdmin(req.body, creatorId);
    res.status(201).json({ success: true, message: 'Sub-admin created', data: subAdmin });
  } catch (error) {
    next(error);
  }
};

// ✅ User Login
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];

    const result = await userService.loginUser(email, password, { ip, userAgent });

    res.cookie('token', result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict',
      maxAge: 24 * 60 * 60 * 1000 // 1 day
    });

    res.status(200).json({
      success: true,
      message: result.message,
      user: result.user
    });
  } catch (error) {
    next(error);
  }
};

// ✅ User Logout
const logoutUser = async (req, res, next) => {
  try {
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict',
    });
    res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
};

// ✅ Get All Users
const getUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers();
    res.status(200).json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

// ✅ Get User by ID
const getUser = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

// ✅ Update User
const updateUser = async (req, res, next) => {
  try {
    const updaterId = req.user?._id || null;
    const updated = await userService.updateUser(req.params.id, req.body, updaterId);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, message: 'User updated', data: updated });
  } catch (error) {
    next(error);
  }
};

// ✅ Delete User
const deleteUser = async (req, res, next) => {
  try {
    const deleted = await userService.deleteUser(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};

// ✅ Get Login History
const getLoginHistory = async (req, res, next) => {
  try {
    const userId = req.query.id;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required in query parameter (e.g., ?id=USER_ID)',
      });
    }

    const history = await userService.getLoginHistory(userId);

    res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};

const getCurrentUser = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.user.id);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};


// ✅ Export All Controllers
export const userController = {
  createUser,
  createSubAdmin,
  loginUser,
  logoutUser,
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  getLoginHistory,
  getCurrentUser
};
