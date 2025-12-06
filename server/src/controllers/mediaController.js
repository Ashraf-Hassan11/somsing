import { 
  addMediaFile, 
  getMediaFileById,
  getMediaFilesByCategory, 
  getAllMediaFiles,
  updateMediaFile,
  deleteMediaFile,
  getMediaStats
} from '../services/mediaService.js';
import fs from 'fs';
import path from 'path';

/**
 * Get all media files with pagination, filtering, and sorting
 * @route GET /api/media
 * @access Public
 */
export const getAllMedia = async (req, res, next) => {
  try {
    const result = await getAllMediaFiles(req.query);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Get media file statistics
 * @route GET /api/media/stats
 * @access Public
 */
export const getMediaStatistics = async (req, res, next) => {
  try {
    const stats = await getMediaStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
};

/**
 * Get media files by category
 * @route GET /api/media/category/:category
 * @access Public
 */
export const getMediaByCategory = async (req, res, next) => {
  try {
    const { category } = req.params;
    const files = await getMediaFilesByCategory(category);
    res.json(files);
  } catch (error) {
    next(error);
  }
};

/**
 * Get a media file by ID
 * @route GET /api/media/:id
 * @access Public
 */
export const getMediaById = async (req, res, next) => {
  try {
    const file = await getMediaFileById(req.params.id);
    res.json(file);
  } catch (error) {
    next(error);
  }
};

/**
 * Add a new media file record
 * @route POST /api/media
 * @access Private (should be protected by auth middleware)
 */
export const createMedia = async (req, res, next) => {
  try {
    const { name, category, mediaType, path } = req.body;
    const addedFile = await addMediaFile(name, category, mediaType, path);
    res.status(201).json(addedFile);
  } catch (error) {
    next(error);
  }
};

/**
 * Add a new media file record with file upload
 * @route POST /api/media/upload
 * @access Private (should be protected by auth middleware)
 */
export const createMediaWithFile = async (req, res, next) => {
  try {
    const { title, category, mediaType } = req.body;
    const file = req.file;
    
    if (!file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    console.log(`📁 Processing upload: ${title} (${file.originalname})`);
    console.log(`📁 Temporary file: ${file.filename}`);

    // Determine media type from file mimetype
    const detectedMediaType = file.mimetype.startsWith('image/') ? 'image' : 'video';
    const folderName = detectedMediaType === 'image' ? 'images' : 'videos';
    
    // Create the proper filename based on the title
    const safeTitle = (title || file.originalname)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-') // Replace non-alphanumeric with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single
      .replace(/^-|-$/g, ''); // Remove leading/trailing hyphens
    
    const ext = path.extname(file.originalname);
    const properFilename = `${safeTitle}${ext}`;
    
    // Rename the file to the proper name
    // Path to resources folder at project root (one level up from server)
    const tempPath = path.join(process.cwd(), '..', 'resources', folderName, file.filename);
    const finalPath = path.join(process.cwd(), '..', 'resources', folderName, properFilename);
    
    // Check if final file already exists and remove it
    if (fs.existsSync(finalPath)) {
      fs.unlinkSync(finalPath);
      console.log(`🗑️ Removed existing file: ${properFilename}`);
    }
    
    // Rename the temporary file to the final name
    fs.renameSync(tempPath, finalPath);
    console.log(`🔄 Renamed file: ${file.filename} → ${properFilename}`);
    
    // Create path: resources/{mediaType}/{filename}
    const relPath = `resources/${folderName}/${properFilename}`;
    
    console.log(`💾 File saved to: ${relPath}`);
    
    // Save to database
    const addedFile = await addMediaFile(
      title || file.originalname,
      category || '',
      detectedMediaType,
      relPath
    );
    
    console.log(`🗄️ Database record created with ID: ${addedFile.id}`);
    console.log(`✅ Upload complete: ${title}`);
    
    res.status(201).json(addedFile);
  } catch (error) {
    console.error('❌ Upload failed:', error);
    next(error);
  }
};

/**
 * Update a media file record
 * @route PUT /api/media/:id
 * @access Private (should be protected by auth middleware)
 */
export const updateMedia = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updatedFile = await updateMediaFile(id, req.body);
    res.json(updatedFile);
  } catch (error) {
    next(error);
  }
};

/**
 * Partially update a media file record
 * @route PATCH /api/media/:id
 * @access Private (should be protected by auth middleware)
 */
export const patchMedia = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updatedFile = await updateMediaFile(id, req.body);
    res.json(updatedFile);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a media file record
 * @route DELETE /api/media/:id
 * @access Private (should be protected by auth middleware)
 */
export const deleteMedia = async (req, res, next) => {
  try {
    const { id } = req.params;
    await deleteMediaFile(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}; 