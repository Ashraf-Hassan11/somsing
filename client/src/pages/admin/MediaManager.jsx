import React, { useEffect, useState } from 'react';
import { getAllMediaFiles, getMediaFileUrl, deleteMediaFile } from '../../services/mediaService';
import { useCategoryStore } from '../../store/categoryStore';
import { useDashboardStore } from '../../store/dashboardStore';
import { useWordStore } from '../../store/wordStore';

const MediaManager = () => {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [mediaType, setMediaType] = useState('');
  const { categories, fetchCategories } = useCategoryStore();
  const { refreshDashboard } = useDashboardStore();
  const { invalidateCategory: invalidateWordCache } = useWordStore();

  // Fetch categories on mount
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Fetch media from API with filters and sorting
  const fetchMedia = async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      // Always sort by createdAt desc
      const data = await getAllMediaFiles({
        ...params,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      });
      let results = data.data || [];
      const q = (params.search || '').trim().toLowerCase();
      if (q) {
        // Sort: exact match > startsWith > includes > rest, all by recency
        results = results.sort((a, b) => {
          const aName = a.name.toLowerCase();
          const bName = b.name.toLowerCase();
          if (aName === q && bName !== q) return -1;
          if (bName === q && aName !== q) return 1;
          if (aName.startsWith(q) && !bName.startsWith(q)) return -1;
          if (bName.startsWith(q) && !aName.startsWith(q)) return 1;
          if (aName.includes(q) && !bName.includes(q)) return -1;
          if (bName.includes(q) && !aName.includes(q)) return 1;
          // fallback: latest first
          return new Date(b.createdAt) - new Date(a.createdAt);
        });
      }
      setMedia(results);
      setSelectedIds([]); // Clear selection on new fetch
    } catch {
      setError('Failed to load media');
    } finally {
      setLoading(false);
    }
  };

  // Refetch media when filters/search change
  useEffect(() => {
    fetchMedia({ search, category, mediaType });
  }, [search, category, mediaType]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this media?')) return;
    setDeletingId(id);
    try {
      const deletedItem = media.find(item => item.id === id); // Get item before deleting
      await deleteMediaFile(id);
      setMedia(media.filter((item) => item.id !== id));
      setSelectedIds(selectedIds.filter((sid) => sid !== id));
      fetchCategories(true); // Force refresh categories after delete
      refreshDashboard(); // Force refresh dashboard after delete
      if (deletedItem && deletedItem.category) {
        invalidateWordCache(deletedItem.category); // Invalidate cache
      }
    } catch {
      alert('Failed to delete media');
    } finally {
      setDeletingId(null);
    }
  };

  // Multi-select logic
  const handleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
    );
  };
  const allVisibleIds = media.map((item) => item.id);
  const allSelected = allVisibleIds.length > 0 && allVisibleIds.every((id) => selectedIds.includes(id));
  const handleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(allVisibleIds);
    }
  };

  // Bulk delete
  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${selectedIds.length} selected media? This cannot be undone.`)) return;
    setBulkDeleting(true);
    try {
      const affectedCategories = new Set(
        media
          .filter(item => selectedIds.includes(item.id))
          .map(item => item.category)
          .filter(Boolean) // Remove null/undefined categories
      );

      for (const id of selectedIds) {
        await deleteMediaFile(id);
      }
      setMedia(media.filter((item) => !selectedIds.includes(item.id)));
      setSelectedIds([]);
      fetchCategories(true); // Force refresh categories after bulk delete
      refreshDashboard(); // Force refresh dashboard after bulk delete
      affectedCategories.forEach(cat => invalidateWordCache(cat)); // Invalidate caches
    } catch {
      alert('Failed to delete some media');
    } finally {
      setBulkDeleting(false);
    }
  };

  return (
    <main className="bg-stone-50 min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
          <h1 className="text-3xl font-bold text-stone-800">Manage Media</h1>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
      <input
        type="search"
        placeholder="Search by name or category"
        value={search}
        onChange={e => setSearch(e.target.value)}
              className="w-full sm:w-64 px-4 py-3 rounded-lg border border-stone-300 bg-white focus:ring-2 focus:ring-teal-500 focus:border-transparent shadow-sm"
            />
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full sm:w-48 px-4 py-3 rounded-lg border border-stone-300 bg-white focus:ring-2 focus:ring-teal-500 focus:border-transparent shadow-sm"
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat.name || cat} value={cat.name || cat}>{cat.name || cat}</option>
              ))}
            </select>
            <select
              value={mediaType}
              onChange={e => setMediaType(e.target.value)}
              className="w-full sm:w-40 px-4 py-3 rounded-lg border border-stone-300 bg-white focus:ring-2 focus:ring-teal-500 focus:border-transparent shadow-sm"
            >
              <option value="">All Types</option>
              <option value="image">Images</option>
              <option value="video">Videos</option>
            </select>
          </div>
        </div>
        {/* Bulk actions bar */}
        {media.length > 0 && (
          <div className="flex items-center mb-4 gap-4">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={handleSelectAll}
              disabled={loading || bulkDeleting}
              className="w-5 h-5 accent-teal-500 rounded border-stone-300"
              aria-label="Select all visible media"
            />
            <span className="text-stone-700 text-sm font-medium select-none">
              Select All
            </span>
            {selectedIds.length > 0 && (
              <button
                onClick={handleBulkDelete}
                disabled={bulkDeleting || loading}
                className="ml-4 bg-red-500 text-white font-semibold px-6 py-2 rounded-lg shadow hover:bg-red-600 transition-colors disabled:bg-red-200 disabled:cursor-not-allowed"
              >
                {bulkDeleting ? `Deleting...` : `Delete Selected (${selectedIds.length})`}
              </button>
            )}
          </div>
        )}
        {loading ? (
          <div className="flex justify-center items-center min-h-[200px]">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500"></div>
            <span className="ml-4 text-teal-500 font-semibold">Loading media...</span>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-lg text-center font-semibold max-w-lg mx-auto">{error}</div>
        ) : media.length === 0 ? (
          <div className="bg-white border border-stone-200 text-stone-500 p-8 rounded-xl text-center font-semibold max-w-lg mx-auto">No media found.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {media.map(item => (
              <div key={item.id} className={`bg-white rounded-xl shadow-md border border-stone-200 p-4 flex flex-col relative ${selectedIds.includes(item.id) ? 'ring-2 ring-teal-400' : ''}`}>
                <input
                  type="checkbox"
                  checked={selectedIds.includes(item.id)}
                  onChange={() => handleSelect(item.id)}
                  disabled={bulkDeleting || loading}
                  className="absolute top-4 left-4 w-5 h-5 accent-teal-500 rounded border-stone-300 z-10"
                  aria-label={`Select media ${item.name}`}
                />
                <div className="aspect-video bg-stone-100 rounded-lg overflow-hidden mb-4 flex items-center justify-center">
                {item.mediaType.startsWith('image') ? (
                    <img src={getMediaFileUrl(item.path)} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <video src={getMediaFileUrl(item.path)} className="w-full h-full object-cover" controls />
                  )}
                </div>
                <div className="flex-1">
                  <div className="font-bold text-lg text-stone-800 mb-1 truncate" title={item.name}>{item.name}</div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="inline-block bg-teal-100 text-teal-700 text-xs font-semibold px-2 py-1 rounded">{item.category || 'Uncategorized'}</span>
                    <span className="inline-block bg-stone-200 text-stone-700 text-xs font-medium px-2 py-1 rounded">{item.mediaType}</span>
                  </div>
                  <div className="text-xs text-stone-400 mb-2">{new Date(item.createdAt).toLocaleDateString()}</div>
                </div>
                <button
                  onClick={() => handleDelete(item.id)}
                  disabled={deletingId === item.id || bulkDeleting || loading}
                  className={`mt-2 w-full py-2 rounded-lg font-semibold transition-colors ${deletingId === item.id || bulkDeleting || loading ? 'bg-red-200 text-red-700 cursor-not-allowed' : 'bg-red-500 text-white hover:bg-red-600'}`}
                >
                  {deletingId === item.id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default MediaManager; 