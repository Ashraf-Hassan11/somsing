import jwt from 'jsonwebtoken';
import * as userService from '../services/userService.js';

/**
 * Middleware to authenticate JWT token
 */
export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        error: 'Access denied',
        message: 'No token provided'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from database
    const user = await userService.findUserById(decoded.id);
    if (!user) {
      return res.status(401).json({
        error: 'Invalid token',
        message: 'User not found'
      });
    }

    // Add user to request object
    req.user = {
      id: user.id,
      email: user.email,
      fullName: user.fullName
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: 'Invalid token',
        message: 'Invalid or expired token'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Token expired',
        message: 'Token has expired'
      });
    }

    console.error('Auth middleware error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Authentication failed'
    });
  }
};

/**
 * Middleware to check if user is admin
 * Note: This is a basic implementation. You might want to add an 'isAdmin' field to your user schema
 */
export const requireAdmin = async (req, res, next) => {
  try {
    // First authenticate the token
    await authenticateToken(req, res, (err) => {
      if (err) return next(err);
    });

    // For now, we'll use a simple check. In production, you should add an isAdmin field to your user schema
    // const user = await userService.findUserById(req.user.id);
    // if (!user.isAdmin) {
    //   return res.status(403).json({
    //     error: 'Access denied',
    //     message: 'Admin access required'
    //   });
    // }

    // For development, we'll allow all authenticated users to access admin routes
    // Remove this in production and implement proper admin checks
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Optional authentication middleware
 * Adds user to req if token is valid, but doesn't require it
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return next(); // Continue without user
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from database
    const user = await userService.findUserById(decoded.id);
    if (user) {
      req.user = {
        id: user.id,
        email: user.email,
        fullName: user.fullName
      };
    }

    next();
  } catch (error) {
    // If token is invalid, just continue without user
    next();
  }
}; 