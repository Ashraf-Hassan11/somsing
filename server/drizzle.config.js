import { defineConfig } from 'drizzle-kit';
import 'dotenv/config';

export default defineConfig({
  schema: './src/db/schema.js',
  out: './drizzle/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_dfGYNOCoXI35@ep-wild-waterfall-ae9h7mkq-pooler.c-2.us-east-2.aws.neon.tech/sing-lan-dic?sslmode=require'
  },
});