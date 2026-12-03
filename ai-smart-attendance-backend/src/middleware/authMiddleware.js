/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance-backend/src/middleware/authMiddleware.js */
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;

  // Read header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Extract token
      token = req.headers.authorization.split(' ')[1];

      // Decode and verify
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Fetch user profile from DB (excluding password) and append to request
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        res.status(401);
        throw new Error('Unauthorized access, user account not found');
      }

      next();
    } catch (error) {
      console.error('JWT Token Verification Error:', error.message);
      res.status(401);
      res.json({ success: false, message: 'Unauthorized, session token expired or invalid' });
    }
  } else {
    res.status(401);
    res.json({ success: false, message: 'Access denied, token credentials missing' });
  }
};
