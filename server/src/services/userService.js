import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { eq, and, or, like, desc, asc, sql } from 'drizzle-orm';

/**
 * Create a new user
 */
export const createUser = async (userData) => {
  const result = await db.insert(users).values(userData).returning();
  return result[0];
};

/**
 * Find user by email
 */
export const findUserByEmail = async (email) => {
  const result = await db.select().from(users).where(eq(users.email, email));
  return result[0];
};

/**
 * Find user by ID
 */
export const findUserById = async (id) => {
  const result = await db.select().from(users).where(eq(users.id, id));
  return result[0];
};

/**
 * Update user
 */
export const updateUser = async (id, updateData) => {
  const result = await db
    .update(users)
    .set(updateData)
    .where(eq(users.id, id))
    .returning();
  return result[0];
};

/**
 * Delete user
 */
export const deleteUser = async (id) => {
  const result = await db
    .delete(users)
    .where(eq(users.id, id))
    .returning();
  return result[0];
};

/**
 * Get all users with pagination and search
 */
export const getAllUsers = async ({ page = 1, limit = 10, search = '' }) => {
  const offset = (page - 1) * limit;
  
  let whereClause = undefined;
  
  if (search) {
    whereClause = or(
      like(users.fullName, `%${search}%`),
      like(users.email, `%${search}%`)
    );
  }

  // Get total count
  const countResult = await db
    .select({ count: sql`count(*)` })
    .from(users)
    .where(whereClause);
  
  const total = parseInt(countResult[0].count);

  // Get users
  const usersResult = await db
    .select({
      id: users.id,
      fullName: users.fullName,
      email: users.email,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt
    })
    .from(users)
    .where(whereClause)
    .orderBy(desc(users.createdAt))
    .limit(limit)
    .offset(offset);

  const totalPages = Math.ceil(total / limit);
  const hasNext = page < totalPages;
  const hasPrev = page > 1;

  return {
    data: usersResult,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext,
      hasPrev
    }
  };
}; 