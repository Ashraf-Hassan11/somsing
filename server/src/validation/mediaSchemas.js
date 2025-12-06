import { z } from 'zod';

// Validation schemas for media API
export const addMediaSchema = z.object({
  name: z.string()
    .min(1, 'Name is required')
    .max(255, 'Name must be less than 255 characters')
    .regex(/^[a-zA-Z0-9\s\-_\.]+$/, 'Name can only contain letters, numbers, spaces, hyphens, underscores, and dots'),
  category: z.string()
    .min(1, 'Category is required')
    .max(100, 'Category must be less than 100 characters')
    .regex(/^[a-zA-Z0-9\s\-_]+$/, 'Category can only contain letters, numbers, spaces, hyphens, and underscores'),
  mediaType: z.enum(['image', 'video'], {
    errorMap: () => ({ message: 'Media type must be either "image" or "video"' })
  }),
  path: z.string()
    .min(1, 'Path is required')
    .max(500, 'Path must be less than 500 characters')
    .regex(/^resources\/[a-zA-Z0-9\/\-_\.]+$/, 'Path must start with "resources/" and contain only valid characters')
});

export const updateMediaSchema = addMediaSchema.partial();

export const mediaIdSchema = z.object({
  id: z.string().uuid('ID must be a valid UUID'),
});

export const categorySchema = z.object({
  category: z.string()
    .min(1, 'Category is required')
    .max(100, 'Category must be less than 100 characters')
});

// Query parameters for listing media files
export const listMediaQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(val => parseInt(val, 10)).default('1'),
  limit: z.string().regex(/^\d+$/).transform(val => parseInt(val, 10)).default('20'),
  category: z.string().optional(),
  mediaType: z.enum(['image', 'video']).optional(),
  search: z.string().optional(),
  sortBy: z.enum(['name', 'category', 'mediaType', 'createdAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc')
});

// Response schemas for consistent API responses
export const mediaResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  category: z.string().nullable(),
  mediaType: z.string(),
  path: z.string(),
  createdAt: z.date()
});

export const mediaListResponseSchema = z.object({
  data: z.array(mediaResponseSchema),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
    hasNext: z.boolean(),
    hasPrev: z.boolean()
  })
});

export const errorResponseSchema = z.object({
  error: z.string(),
  details: z.string().optional()
}); 