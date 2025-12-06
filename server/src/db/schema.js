import { pgTable, uuid, text, varchar, integer, timestamp, boolean } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  fullName: varchar('full_name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: varchar('password', { length: 255 }).notNull(),
  role: varchar('role', { length: 20 }).notNull().default('user'), // <-- Added role column
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Simplified table for storing media file metadata
export const mediaFiles = pgTable('media_files', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  category: varchar('category', { length: 100 }),
  mediaType: varchar('media_type', { length: 20 }).notNull(), // 'image' or 'video'
  path: varchar('path', { length: 500 }).notNull(), // File path like 'resources/videos/aabo.mp4'
  createdAt: timestamp('created_at').defaultNow(),
});
