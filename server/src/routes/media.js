import express from 'express';
import {
  getAllMedia,
  getMediaStatistics,
  getMediaByCategory,
  getMediaById,
  createMedia,
  updateMedia,
  patchMedia,
  deleteMedia,
  createMediaWithFile
} from '../controllers/mediaController.js';
import { validateRequest } from '../middleware/validation.js';
import {
  addMediaSchema,
  updateMediaSchema,
  mediaIdSchema,
  categorySchema,
  listMediaQuerySchema
} from '../validation/mediaSchemas.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Multer storage config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Determine media type from file mimetype
    const mediaType = file.mimetype.startsWith('image/') ? 'images' : 'videos';
    // Path to resources folder at project root (one level up from server)
    const uploadPath = path.join(process.cwd(), '..', 'resources', mediaType);
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Use original filename with timestamp to avoid conflicts
    // We'll rename it in the controller after we have the form data
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext);
    const timestamp = Date.now();
    const filename = `${base}-${timestamp}${ext}`;
    
    console.log(`📝 Multer filename: ${filename} (original: ${file.originalname})`);
    console.log(`📝 Form data available:`, Object.keys(req.body));
    
    cb(null, filename);
  }
});

// Add file filter to validate file types
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'video/mp4'];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPG, PNG, and MP4 files are allowed.'), false);
  }
};

const upload = multer({ 
  storage,
  fileFilter,
  limits: {
    fileSize: 200 * 1024 * 1024 // 200MB limit
  }
});

const router = express.Router();

/**
 * @route GET /api/media
 * @desc Get all media files with pagination, filtering, and sorting
 * @access Public
 */
router.get('/', validateRequest(listMediaQuerySchema, 'query'), getAllMedia);

/**
 * @route GET /api/media/stats
 * @desc Get media file statistics
 * @access Public
 */
router.get('/stats', getMediaStatistics);

/**
 * @route GET /api/media/category/:category
 * @desc Get media files by category
 * @access Public
 */
router.get('/category/:category', validateRequest(categorySchema, 'params'), getMediaByCategory);

/**
 * @route GET /api/media/:id
 * @desc Get a media file by ID
 * @access Public
 */
router.get('/:id', validateRequest(mediaIdSchema, 'params'), getMediaById);

/**
 * @route POST /api/media
 * @desc Add a new media file record
 * @access Private (should be protected by auth middleware)
 */
router.post('/', validateRequest(addMediaSchema, 'body'), createMedia);

/**
 * @route POST /api/media/upload
 * @desc Upload a media file (image/video) and metadata
 * @access Private (should be protected by auth middleware)
 */
router.post('/upload', upload.single('file'), (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large. Maximum size is 200MB.' });
    }
    return res.status(400).json({ error: 'File upload error: ' + err.message });
  } else if (err) {
    return res.status(400).json({ error: err.message });
  }
  next();
}, createMediaWithFile);

/**
 * @route PUT /api/media/:id
 * @desc Update a media file record
 * @access Private (should be protected by auth middleware)
 */
router.put('/:id', 
  validateRequest(mediaIdSchema, 'params'),
  validateRequest(updateMediaSchema, 'body'), 
  updateMedia
);

/**
 * @route PATCH /api/media/:id
 * @desc Partially update a media file record
 * @access Private (should be protected by auth middleware)
 */
router.patch('/:id', 
  validateRequest(mediaIdSchema, 'params'),
  validateRequest(updateMediaSchema, 'body'), 
  patchMedia
);

/**
 * @route DELETE /api/media/:id
 * @desc Delete a media file record
 * @access Private (should be protected by auth middleware)
 */
router.delete('/:id', validateRequest(mediaIdSchema, 'params'), deleteMedia);

export default router; 