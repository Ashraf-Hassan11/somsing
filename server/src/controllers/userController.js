import * as userService from '../services/userService.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

/**
 * Get current user profile
 * @route GET /api/users/profile
 * @access Private
 */
export const getCurrentUser = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await userService.findUserById(userId);
    
    if (!user) {
      return res.status(404).json({ 
        error: 'User not found',
        message: 'User not found' 
      });
    }

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      user: userWithoutPassword
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user by ID (admin only)
 * @route GET /api/users/:id
 * @access Private (Admin)
 */
export const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await userService.findUserById(id);
    
    if (!user) {
      return res.status(404).json({ 
        error: 'User not found',
        message: 'User not found' 
      });
    }

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      user: userWithoutPassword
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user profile
 * @route PUT /api/users/profile
 * @access Private
 */
export const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { fullName, email } = req.body;

    // Check if email is being changed and if it's already taken
    if (email) {
      const existingUser = await userService.findUserByEmail(email);
      if (existingUser && existingUser.id !== userId) {
        return res.status(400).json({ 
          error: 'Email already exists',
          message: 'This email is already registered by another user' 
        });
      }
    }

    // Update user
    const updatedUser = await userService.updateUser(userId, {
      fullName,
      email,
      updatedAt: new Date()
    });

    // Remove password from response
    const { password: _, ...userWithoutPassword } = updatedUser;

    res.json({
      message: 'Profile updated successfully',
      user: userWithoutPassword
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Change password
 * @route PUT /api/users/change-password
 * @access Private
 */
export const changePassword = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    // Get current user
    const user = await userService.findUserById(userId);
    if (!user) {
      return res.status(404).json({ 
        error: 'User not found',
        message: 'User not found' 
      });
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({ 
        error: 'Invalid current password',
        message: 'Current password is incorrect' 
      });
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 12);

    // Update password
    await userService.updateUser(userId, {
      password: hashedNewPassword,
      updatedAt: new Date()
    });

    res.json({
      message: 'Password changed successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all users (admin only)
 * @route GET /api/users
 * @access Private (Admin)
 */
export const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    
    const users = await userService.getAllUsers({
      page: parseInt(page),
      limit: parseInt(limit),
      search
    });

    res.json(users);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete user (admin only)
 * @route DELETE /api/users/:id
 * @access Private (Admin)
 */
export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    // Check if user exists
    const user = await userService.findUserById(id);
    if (!user) {
      return res.status(404).json({ 
        error: 'User not found',
        message: 'User not found' 
      });
    }
    // Delete user
    await userService.deleteUser(id);
    res.json({
      message: 'User deleted successfully'
    });
  } catch (error) {
    next(error);
  }
}; 