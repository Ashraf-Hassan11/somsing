import express from 'express';
import mediaRoutes from './routes/media.js';
import userRoutes from './routes/users.js';
import authRoutes from './routes/auth.js';
import categoriesRoutes from './routes/categories.js';
import { db } from './db/index.js';
import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// dovenv


const app = express();
const port = process.env.PORT || 8080;

// Basic middleware
app.use(express.json());

// CORS middleware for development
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Serve static files from /resources
app.use('/resources', express.static(path.join(__dirname, '../../resources')));

// API Routes
app.use('/api/media', mediaRoutes);
app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoriesRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});

// API info endpoint
app.get('/api', (req, res) => {
  res.json({
    message: 'Sign Language Dictionary API',
    version: '1.0.0',
    endpoints: {
      media: '/api/media',
      users: '/api/users',
      health: '/health'
    },
    features: {
      authentication: 'JWT-based authentication',
      validation: 'Zod schema validation',
      fileServing: 'Static file serving from /resources',
      pagination: 'Built-in pagination support',
      search: 'Search and filtering capabilities'
    }
  });
});

async function checkDbConnection() {
  try {
    await db.execute?.('SELECT 1');
    console.log('✅ Database connection successful!');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
}

(async () => {
  await checkDbConnection();
  app.listen(port, () => {
    console.log(`🚀 Sign Language Dictionary API server listening on port ${port}`);
    console.log(`📁 Static files served from: ${path.join(__dirname, '../../resources')}`);
    console.log(`🔗 API available at: http://localhost:${port}/api`);
    console.log(`👥 User management: http://localhost:${port}/api/users`);
    console.log(`📹 Media management: http://localhost:${port}/api/media`);
  });
})();
