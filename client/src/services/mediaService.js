const API_BASE_URL = 'http://localhost:8080/api';

// Get all media files
export const getAllMediaFiles = async (params = {}) => {
  const url = new URL(`${API_BASE_URL}/media`);
  Object.entries(params).forEach(([key, value]) => {
    if (value) url.searchParams.append(key, value);
  });
  const response = await fetch(url.toString());
  if (!response.ok) throw new Error('Failed to fetch media files');
  return await response.json();
};

// Get media files by category
export const getMediaFilesByCategory = async (category) => {
  try {
    const response = await fetch(`${API_BASE_URL}/media/category/${category}`);
    if (!response.ok) throw new Error('Failed to fetch media files by category');
    return await response.json();
  } catch (error) {
    console.error('Error fetching media files by category:', error);
    throw error;
  }
};

// Get media file metadata by name and type
export const getMediaFile = async (name, mediaType) => {
  try {
    const response = await fetch(`${API_BASE_URL}/media/${encodeURIComponent(name)}/${mediaType}`);
    if (!response.ok) throw new Error('Failed to fetch media file');
    return await response.json();
  } catch (error) {
    console.error('Error fetching media file:', error);
    throw error;
  }
};

// Get media file URL for display (using the path from database)
export const getMediaFileUrl = (path) => {
  // Assuming your files are served from the public directory
  return path.startsWith('/') ? path : `/${path}`;
};

// Add a media file record
export const addMediaFile = async (name, category, mediaType, path) => {
  try {
    const response = await fetch(`${API_BASE_URL}/media/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name,
        category,
        mediaType,
        path
      }),
    });

    if (!response.ok) throw new Error('Failed to add media file');
    return await response.json();
  } catch (error) {
    console.error('Error adding media file:', error);
    throw error;
  }
};

// Delete a media file record
export const deleteMediaFile = async (id) => {
  const response = await fetch(`${API_BASE_URL}/media/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete media file');
  // If 204 No Content, just return
  if (response.status === 204) return;
  // Otherwise, try to parse JSON (for error or other status)
  return await response.json();
}; 