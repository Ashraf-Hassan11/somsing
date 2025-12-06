import express from 'express';
import {
  getCurrentUser,
  getUserById,
  updateProfile,
  changePassword,
  getAllUsers,
  deleteUser
} from '../controllers/userController.js';
import { validateRequest } from '../middleware/validation.js';
import { authenticateToken } from '../middleware/auth.js';
import {
  updateProfileSchema,
  changePasswordSchema,
  userIdSchema
} from '../validation/userSchemas.js';

const router = express.Router();

/**
 * @route GET /api/users/profile
 * @desc Get current user profile
 * @access Private
 */
router.get('/profile', authenticateToken, getCurrentUser);

/**
 * @route PUT /api/users/profile
 * @desc Update user profile
 * @access Private
 */
router.put('/profile', 
  authenticateToken, 
  validateRequest(updateProfileSchema, 'body'), 
  updateProfile
);

/**
 * @route PUT /api/users/change-password
 * @desc Change user password
 * @access Private
 */
router.put('/change-password', 
  authenticateToken, 
  validateRequest(changePasswordSchema, 'body'), 
  changePassword
);

/**
 * @route GET /api/users
 * @desc Get all users (admin only)
 * @access Private (Admin)
 */
router.get('/', authenticateToken, getAllUsers);

/**
 * @route GET /api/users/:id
 * @desc Get user by ID (admin only)
 * @access Private (Admin)
 */
router.get('/:id', 
  authenticateToken, 
  validateRequest(userIdSchema, 'params'), 
  getUserById
);

/**
 * @route DELETE /api/users/:id
 * @desc Delete user (admin only)
 * @access Private (Admin)
 */
router.delete('/:id', 
  authenticateToken, 
  validateRequest(userIdSchema, 'params'), 
  deleteUser
);

export default router; 