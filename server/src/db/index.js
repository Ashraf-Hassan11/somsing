import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import * as schema from './schema.js';

const sql = neon(
  process.env.DATABASE_URL ||
    "postgresql://neondb_owner:npg_dfGYNOCoXI35@ep-wild-waterfall-ae9h7mkq-pooler.c-2.us-east-2.aws.neon.tech/sing-lan-dic?sslmode=require"
);
export const db = drizzle(sql, { schema }); 