import { db } from '../db/index.js';
import { mediaFiles } from '../db/schema.js';
import { eq, and, or, ilike, desc, asc, count, sql, isNotNull } from 'drizzle-orm';
import { NotFoundError, ConflictError, ValidationError } from '../middleware/errorHandler.js';
import fs from 'fs';
import path from 'path';

// Add a media file record to the database
export const addMediaFile = async (name, category, mediaType, path) => {
  try {
    // Check if file already exists
    const existing = await db.select()
      .from(mediaFiles)
      .where(and(
        eq(mediaFiles.name, name),
        eq(mediaFiles.mediaType, mediaType)
      ));
    
    if (existing.length > 0) {
      throw new ConflictError(`Media file with name "${name}" and type "${mediaType}" already exists`);
    }
    
    const result = await db.insert(mediaFiles).values({
      name,
      category,
      mediaType,
      path
    }).returning();
    
    return result[0];
  } catch (error) {
    if (error instanceof ConflictError || error instanceof ValidationError) {
      throw error;
    }
    console.error('Error adding media file:', error);
    throw new Error('Failed to add media file');
  }
};

// Get a media file by ID
export const getMediaFileById = async (id) => {
  try {
    const result = await db.select()
      .from(mediaFiles)
      .where(eq(mediaFiles.id, id));
    
    if (result.length === 0) {
      throw new NotFoundError(`Media file with ID "${id}" not found`);
    }
    
    return result[0];
  } catch (error) {
    if (error instanceof NotFoundError) {
      throw error;
    }
    console.error('Error getting media file by ID:', error);
    throw new Error('Failed to get media file');
  }
};

// Get all media files by category
export const getMediaFilesByCategory = async (category) => {
  try {
    const result = await db.select()
      .from(mediaFiles)
      .where(eq(mediaFiles.category, category))
      .orderBy(asc(mediaFiles.name));
    
    return result;
  } catch (error) {
    console.error('Error getting media files by category:', error);
    throw new Error('Failed to get media files by category');
  }
};

// Get all media files with pagination, filtering, and sorting
export const getAllMediaFiles = async (options = {}) => {
  try {
    const {
      page = 1,
      limit = 20,
      category,
      mediaType,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = options;
    
    // Build where conditions
    const conditions = [];
    
    if (category) {
      conditions.push(eq(mediaFiles.category, category));
    }
    
    if (mediaType) {
      conditions.push(eq(mediaFiles.mediaType, mediaType));
    }
    
    if (search) {
      conditions.push(
        or(
          ilike(mediaFiles.name, `%${search}%`),
          ilike(mediaFiles.category, `%${search}%`)
        )
      );
    }
    
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    
    // Get total count
    const countResult = await db.select({ count: count() })
      .from(mediaFiles)
      .where(whereClause);
    
    const total = countResult[0].count;
    
    // Calculate pagination
    const offset = (page - 1) * limit;
    const totalPages = Math.ceil(total / limit);
    
    // Build order by clause
    let orderByClause;
    switch (sortBy) {
      case 'name':
        orderByClause = sortOrder === 'asc' ? asc(mediaFiles.name) : desc(mediaFiles.name);
        break;
      case 'category':
        orderByClause = sortOrder === 'asc' ? asc(mediaFiles.category) : desc(mediaFiles.category);
        break;
      case 'mediaType':
        orderByClause = sortOrder === 'asc' ? asc(mediaFiles.mediaType) : desc(mediaFiles.mediaType);
        break;
      case 'createdAt':
      default:
        orderByClause = sortOrder === 'asc' ? asc(mediaFiles.createdAt) : desc(mediaFiles.createdAt);
        break;
    }
    
    // Get paginated results
    const result = await db.select()
      .from(mediaFiles)
      .where(whereClause)
      .orderBy(orderByClause)
      .limit(limit)
      .offset(offset);
    
    return {
      data: result,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    };
  } catch (error) {
    console.error('Error getting all media files:', error);
    throw new Error('Failed to get media files');
  }
};

// Update a media file
export const updateMediaFile = async (id, updates) => {
  try {
    // Check if file exists
    const existing = await getMediaFileById(id);
    
    // Check for conflicts if name or mediaType is being updated
    if (updates.name || updates.mediaType) {
      const name = updates.name || existing.name;
      const mediaType = updates.mediaType || existing.mediaType;
      
      const conflict = await db.select()
        .from(mediaFiles)
        .where(and(
          eq(mediaFiles.name, name),
          eq(mediaFiles.mediaType, mediaType),
          sql`${mediaFiles.id} != ${id}`
        ));
      
      if (conflict.length > 0) {
        throw new ConflictError(`Media file with name "${name}" and type "${mediaType}" already exists`);
      }
    }
    
    const result = await db.update(mediaFiles)
      .set(updates)
      .where(eq(mediaFiles.id, id))
      .returning();
    
    return result[0];
  } catch (error) {
    if (error instanceof NotFoundError || error instanceof ConflictError) {
      throw error;
    }
    console.error('Error updating media file:', error);
    throw new Error('Failed to update media file');
  }
};

// Delete a media file record
export const deleteMediaFile = async (id) => {
  try {
    // First get the file record to get the path
    const fileRecord = await getMediaFileById(id);
    
    // Delete from database
    const result = await db.delete(mediaFiles)
      .where(eq(mediaFiles.id, id))
      .returning();
    
    if (result.length === 0) {
      throw new NotFoundError(`Media file with ID "${id}" not found`);
    }
    
    // Delete the physical file
    try {
      const filePath = path.join(process.cwd(), '..', fileRecord.path);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log(`🗑️ Deleted file: ${filePath}`);
      } else {
        console.log(`⚠️ File not found at path: ${filePath}`);
      }
    } catch (fileError) {
      console.error('Error deleting physical file:', fileError);
      // Don't throw error here as database record is already deleted
    }
    
    return result[0];
  } catch (error) {
    if (error instanceof NotFoundError) {
      throw error;
    }
    console.error('Error deleting media file:', error);
    throw new Error('Failed to delete media file');
  }
};

// Get media file statistics
export const getMediaStats = async () => {
  try {
    const stats = await db.select({
      total: count(),
      images: count(sql`CASE WHEN ${mediaFiles.mediaType} = 'image' THEN 1 END`),
      videos: count(sql`CASE WHEN ${mediaFiles.mediaType} = 'video' THEN 1 END`)
    }).from(mediaFiles);
    
    const categories = await db.select({
      category: mediaFiles.category,
      count: count()
    })
    .from(mediaFiles)
    .groupBy(mediaFiles.category)
    .orderBy(desc(count()));
    
    return {
      ...stats[0],
      categories: categories.filter(cat => cat.category !== null)
    };
  } catch (error) {
    console.error('Error getting media stats:', error);
    throw new Error('Failed to get media statistics');
  }
}; 

export async function getUniqueCategories() {
  // Use Drizzle ORM's countDistinct and groupBy to count unique word names per category
  const rows = await db
    .select({
      name: mediaFiles.category,
      count: sql`COUNT(DISTINCT ${mediaFiles.name})`
    })
    .from(mediaFiles)
    .where(isNotNull(mediaFiles.category))
    .groupBy(mediaFiles.category);
  return rows.map(row => ({ name: row.name, count: Number(row.count) }));
} 