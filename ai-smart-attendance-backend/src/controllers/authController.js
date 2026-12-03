/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance-backend/src/controllers/authController.js */
import User from '../models/User.js';
import jwt from 'jsonwebtoken';

// Helper to sign JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register a new administrator
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
  try {
    const { username, password, name, email, avatarUrl } = req.body;

    if (!username || !password || !name || !email) {
      res.status(400);
      throw new Error('Please enter all required fields: username, password, name, email');
    }

    // Check duplicate username
    const userExists = await User.findOne({ username: username.toLowerCase() });
    if (userExists) {
      res.status(400);
      throw new Error('Username is already taken');
    }

    const user = await User.create({
      username: username.toLowerCase(),
      password,
      name,
      email,
      avatarUrl: avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80'
    });

    res.status(201).json({
      success: true,
      message: 'Administrator account registered successfully',
      data: {
        _id: user._id,
        username: user.username,
        name: user.name,
        role: user.role,
        email: user.email,
        avatarUrl: user.avatarUrl,
        token: generateToken(user._id)
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate admin & generate JWT token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      res.status(400);
      throw new Error('Please enter both username and password');
    }

    const user = await User.findOne({ username: username.toLowerCase() });

    if (user && (await user.matchPassword(password))) {
      res.status(200).json({
        success: true,
        message: 'Authentication successful',
        data: {
          _id: user._id,
          username: user.username,
          name: user.name,
          role: user.role,
          email: user.email,
          avatarUrl: user.avatarUrl,
          token: generateToken(user._id)
        }
      });
    } else {
      res.status(401);
      throw new Error('Invalid username or password credentials');
    }
  } catch (error) {
    next(error);
  }
};
