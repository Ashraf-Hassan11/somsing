import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDashboardStore } from '../../store/dashboardStore';
import { useCategoryStore } from '../../store/categoryStore';
import { useWordStore } from '../../store/wordStore';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const MediaUpload = () => {
  const navigate = useNavigate();
  const { addRecentMedia } = useDashboardStore();
  const { refreshDashboard } = useDashboardStore();
  const { categories, fetchCategories } = useCategoryStore();
  const { invalidateCategory: invalidateWordCache } = useWordStore();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [mediaType, setMediaType] = useState('image');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [categoryInput, setCategoryInput] = useState('');
  const fileInputRef = useRef(null);
  const categoryDropdownRef = useRef(null);

  // Fetch categories on component mount
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Handle click outside dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(event.target)) {
        setShowCategoryDropdown(false);
      }
    };

    if (showCategoryDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showCategoryDropdown]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      processFile(selectedFile);
    }
  };

  const processFile = (selectedFile) => {
    // Only allow mp4, png, jpg
    const validTypes = ['image/png', 'image/jpeg', 'video/mp4'];
    if (!validTypes.includes(selectedFile.type)) {
      setFeedback('Please select a valid file: PNG, JPG, or MP4 only.');
      return;
    }
    // Validate file size (200MB limit)
    if (selectedFile.size > 200 * 1024 * 1024) {
      setFeedback('File size must be less than 200MB.');
      return;
    }
    setFile(selectedFile);
    setMediaType(selectedFile.type.startsWith('image') ? 'image' : 'video');
    setFeedback('');
    setPreview(null); // No preview
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleCategorySelect = (selectedCategory) => {
    setCategory(selectedCategory);
    setCategoryInput(selectedCategory);
    setShowCategoryDropdown(false);
  };

  const handleCategoryInputChange = (e) => {
    const value = e.target.value;
    setCategoryInput(value);
    setCategory(value);
    setShowCategoryDropdown(true);
  };

  const filteredCategories = categories.filter(cat =>
    cat.name.toLowerCase().includes(categoryInput.toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setFeedback('Please select a file.');
      return;
    }
    if (!name.trim()) {
      setFeedback('Please enter a name.');
      return;
    }
    if (!category.trim()) {
      setFeedback('Please select or enter a category.');
      return;
    }
    setUploading(true);
    setUploadProgress(0);
    setFeedback('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', name.trim());
      formData.append('category', category.trim());
      formData.append('mediaType', mediaType);

      const res = await fetch(`${API_BASE_URL}/media/upload`, {
        method: 'POST',
        body: formData,
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Upload failed');
      }

      const uploadedMedia = await res.json();
      
      // Update dashboard store
      addRecentMedia(uploadedMedia);
      // Force refresh dashboard
      refreshDashboard();
      // Force refresh categories in store
      fetchCategories(true);
      // Invalidate word cache for this category
      invalidateWordCache(category.trim());
      
      setFeedback('Upload successful! Redirecting...');
      setTimeout(() => {
        navigate('/admin/media');
      }, 1500);
    } catch (err) {
      setFeedback(err.message || 'Upload failed');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const removeFile = () => {
    setFile(null);
    setPreview(null);
    setMediaType('image');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="p-4 max-w-4xl mx-auto min-h-screen">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Upload Media</h1>
        <p className="text-gray-600">Add new images or videos to your media library</p>
      </div>

      <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* File Upload Area */}
          <div>
            <label className="block text-lg font-semibold text-gray-700 mb-4">Media File</label>
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer
                ${dragActive ? 'border-teal-500 bg-teal-50' : 'border-gray-300 hover:border-teal-400'}
              `}
              onClick={() => fileInputRef.current?.click()}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              tabIndex={0}
              role="button"
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click(); }}
            >
              {!file ? (
                <div>
                  <div className="text-6xl mb-4">📁</div>
                  <p className="text-lg text-gray-600 mb-2">
                    Drag and drop your file here, or <span className="text-teal-600 font-semibold">click to browse</span>
                  </p>
                  <p className="text-sm text-gray-500">
                    Supports: PNG, JPG, JPEG, MP4 (Max 200MB)
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <p className="font-semibold text-gray-800">{file.name}</p>
                    <p className="text-sm text-gray-500">
                      {(file.size / 1024 / 1024).toFixed(2)} MB • {mediaType}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={removeFile}
                    className="text-red-600 hover:text-red-700 text-sm font-semibold"
                  >
                    Remove file
                  </button>
                </div>
              )}
              <input
                id="media-upload-input"
                ref={fileInputRef}
                type="file"
                accept=".png,.jpg,.jpeg,.mp4"
                onChange={handleFileChange}
                className="hidden"
                tabIndex={-1}
              />
            </div>
          </div>

          {/* Upload Progress */}
          {uploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Uploading...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-teal-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                placeholder="Enter media name"
                required
              />
            </div>

            <div className="relative" ref={categoryDropdownRef}>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Category
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={categoryInput}
                  onChange={handleCategoryInputChange}
                  onFocus={() => setShowCategoryDropdown(true)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Select or type a new category"
                />
                {showCategoryDropdown && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    {filteredCategories.length > 0 ? (
                      filteredCategories.map((cat) => (
                        <button
                          key={cat.name}
                          type="button"
                          onClick={() => handleCategorySelect(cat.name)}
                          className="w-full px-4 py-3 text-left hover:bg-gray-100 focus:bg-gray-100 focus:outline-none border-b border-gray-100 last:border-b-0"
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-medium text-gray-800">{cat.name}</span>
                            <span className="text-sm text-gray-500">{cat.count} items</span>
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-3 text-gray-500 text-sm">
                        No existing categories found. Type to create a new one.
                      </div>
                    )}
                    {categoryInput && !filteredCategories.find(cat => cat.name.toLowerCase() === categoryInput.toLowerCase()) && (
                      <button
                        type="button"
                        onClick={() => handleCategorySelect(categoryInput)}
                        className="w-full px-4 py-3 text-left bg-teal-50 hover:bg-teal-100 focus:bg-teal-100 focus:outline-none border-t border-teal-200"
                      >
                        <span className="font-medium text-teal-700">
                          Create "{categoryInput}"
                        </span>
                      </button>
                      )}
                  </div>
                )}
              </div>
              {categories.length > 0 && (
                <p className="text-xs text-gray-500 mt-1">
                  {categories.length} existing categories available
                </p>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={uploading || !file}
              className="bg-teal-600 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-200 shadow-md hover:bg-teal-700 hover:shadow-lg disabled:bg-gray-400 disabled:cursor-not-allowed disabled:shadow-none"
            >
              {uploading ? 'Uploading...' : 'Upload Media'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin/media')}
              className="bg-gray-200 text-gray-700 px-8 py-3 rounded-lg font-semibold transition-all duration-200 hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        </form>

        {/* Feedback Message */}
        {feedback && (
          <div className={`mt-6 p-4 rounded-lg ${
            feedback.includes('success') 
              ? 'bg-green-50 text-green-800 border border-green-200' 
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {feedback}
          </div>
        )}
      </div>
    </div>
  );
};

export default MediaUpload; 