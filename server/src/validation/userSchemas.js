import { z } from 'zod';

// Registration schema
export const registerSchema = z.object({
  fullName: z.string()
    .min(2, 'Full name must be at least 2 characters')
    .max(255, 'Full name must be less than 255 characters')
    .regex(/^[a-zA-Z\s]+$/, 'Full name can only contain letters and spaces'),
  email: z.string()
    .email('Please provide a valid email address')
    .max(255, 'Email must be less than 255 characters'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(255, 'Password must be less than 255 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must be at least 8 characters and include a lowercase letter, an uppercase letter, and a number.'
    )
});

// Login schema
export const loginSchema = z.object({
  email: z.string()
    .email('Please provide a valid email address'),
  password: z.string()
    .min(1, 'Password is required')
});

// Update profile schema
export const updateProfileSchema = z.object({
  fullName: z.string()
    .min(2, 'Full name must be at least 2 characters')
    .max(255, 'Full name must be less than 255 characters')
    .regex(/^[a-zA-Z\s]+$/, 'Full name can only contain letters and spaces')
    .optional(),
  email: z.string()
    .email('Please provide a valid email address')
    .max(255, 'Email must be less than 255 characters')
    .optional()
});

// Change password schema
export const changePasswordSchema = z.object({
  currentPassword: z.string()
    .min(1, 'Current password is required'),
  newPassword: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(255, 'Password must be less than 255 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must be at least 8 characters and include a lowercase letter, an uppercase letter, and a number.'
    )
});

// User ID schema for params
export const userIdSchema = z.object({
  id: z.string().uuid('User ID must be a valid UUID'),
});

// Query parameters for listing users
export const listUsersQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(val => parseInt(val, 10)).default('1'),
  limit: z.string().regex(/^\d+$/).transform(val => parseInt(val, 10)).default('10'),
  search: z.string().optional()
});

// Response schemas for consistent API responses
export const userResponseSchema = z.object({
  id: z.number(),
  fullName: z.string(),
  email: z.string(),
  createdAt: z.date(),
  updatedAt: z.date()
});

export const userListResponseSchema = z.object({
  data: z.array(userResponseSchema),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
    hasNext: z.boolean(),
    hasPrev: z.boolean()
  })
});

export const authResponseSchema = z.object({
  message: z.string(),
  user: userResponseSchema,
  token: z.string()
});

export const errorResponseSchema = z.object({
  error: z.string(),
  message: z.string()
}); 