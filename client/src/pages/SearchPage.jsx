import React, { useState, useEffect, useRef } from 'react';
import { useCategoryStore } from '../store/categoryStore';
import api from '../api';
import { useSearchParams } from 'react-router-dom';

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function getImageUrls(name) {
  const slug = slugify(name);
  return [
    `/resources/images/${slug}.jpg`,
    `/resources/images/${slug}.png`,
  ];
}

// Custom hook for image fallback logic
function useImageWithFallback(selected) {
  const [imgSrc, setImgSrc] = React.useState(selected.imageUrl || (selected.name ? getImageUrls(selected.name)[0] : null));
  const [triedPng, setTriedPng] = React.useState(false);
  React.useEffect(() => {
    setImgSrc(selected.imageUrl || (selected.name ? getImageUrls(selected.name)[0] : null));
    setTriedPng(false);
  }, [selected]);
  const handleError = () => {
    if (!triedPng && selected.name) {
      setImgSrc(getImageUrls(selected.name)[1]);
      setTriedPng(true);
    } else {
      setImgSrc(null);
    }
  };
  return [imgSrc, handleError];
}

const DEBOUNCE_MS = 350;

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('search') || '';
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [category, setCategory] = useState('');
  const [mediaType, setMediaType] = useState('');
  const { categories, fetchCategories } = useCategoryStore();
  const debounceRef = useRef();

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // If the URL search param changes, update the input and trigger search
  useEffect(() => {
    const urlQuery = searchParams.get('search') || '';
    setQuery(urlQuery);
  }, [searchParams]);

  // Debounced dynamic search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query && !category && !mediaType) {
      setResults([]);
      setSelectedIndex(0);
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const params = {};
        if (query) params.search = query;
        if (category) params.category = category;
        if (mediaType) params.mediaType = mediaType;
        const { data } = await api.get('/media', { params });
        // Merge by name: show both image and video if available
        const merged = {};
        (data.data || []).forEach(item => {
          const key = item.name.toLowerCase();
          if (!merged[key]) {
            merged[key] = {
              ...item,
              imageUrl: null,
              videoUrl: null,
            };
          }
          const slug = slugify(item.name);
          if (item.mediaType === 'image') {
            merged[key].imageUrl = item.mediaUrl || item.path || `/resources/images/${slug}.jpg`;
          }
          if (item.mediaType === 'video') {
            merged[key].videoUrl = item.mediaUrl || item.path || `/resources/videos/${slug}.mp4`;
          }
        });
        // Convert to array
        let mergedArr = Object.values(merged);
        // Sort: exact match first, then startsWith, then includes, then rest
        if (query) {
          const q = query.toLowerCase();
          mergedArr = mergedArr.sort((a, b) => {
            const aName = a.name.toLowerCase();
            const bName = b.name.toLowerCase();
            if (aName === q && bName !== q) return -1;
            if (bName === q && aName !== q) return 1;
            if (aName.startsWith(q) && !bName.startsWith(q)) return -1;
            if (bName.startsWith(q) && !aName.startsWith(q)) return 1;
            if (aName.includes(q) && !bName.includes(q)) return -1;
            if (bName.includes(q) && !aName.includes(q)) return 1;
            return aName.localeCompare(bName);
          });
        }
        setResults(mergedArr);
        setSelectedIndex(0);
        setError(null);
      } catch {
        setError('Failed to search.');
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, DEBOUNCE_MS);
    // eslint-disable-next-line
  }, [query, category, mediaType]);

  const selected = results[selectedIndex];
  // Use the custom hook for image fallback
  const [imgSrc, handleImgError] = useImageWithFallback(selected || {});

  // When clicking a word, update the detail view
  const handleResultClick = idx => {
    setSelectedIndex(idx);
  };

  // When user types, update the URL param as well
  const handleInputChange = (e) => {
    setQuery(e.target.value);
    setSearchParams(prev => {
      const params = new URLSearchParams(prev);
      if (e.target.value) {
        params.set('search', e.target.value);
      } else {
        params.delete('search');
      }
      return params;
    });
  };

  return (
    <main className="bg-stone-50 min-h-screen">
      <div className="container mx-auto px-6 py-12">
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-stone-200 shadow-sm">
          <h1 className="text-3xl font-bold mb-4 text-stone-800">Search Results</h1>
          {/* Search Bar + Filters */}
          <form className="mb-8 flex flex-col sm:flex-row gap-3 items-stretch" onSubmit={e => e.preventDefault()}>
            <input
              type="search"
              value={query}
              onChange={handleInputChange}
              placeholder="Search for a phrase or sentence..."
              className="w-full px-5 py-3 text-stone-700 bg-white rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
              autoFocus
            />
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="px-4 py-3 rounded-lg border border-stone-200 bg-stone-50 text-stone-700 min-w-[140px]"
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat.name} value={cat.name}>{cat.name}</option>
              ))}
            </select>
            <select
              value={mediaType}
              onChange={e => setMediaType(e.target.value)}
              className="px-4 py-3 rounded-lg border border-stone-200 bg-stone-50 text-stone-700 min-w-[140px]"
            >
              <option value="">All Types</option>
              <option value="video">Videos</option>
              <option value="image">Images</option>
            </select>
          </form>
          <div className="flex flex-col md:flex-row">
            {/* Left Column: Search Results List */}
            <aside className="w-full md:w-1/3 lg:w-1/4 border-r-0 md:border-r border-stone-200">
              <div className="p-4">
                <h2 className="font-bold text-lg mb-2 text-stone-800">Results ({results.length})</h2>
                <nav className="flex flex-col gap-1 max-h-[60vh] overflow-y-auto pr-1">
                  {loading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-teal-500"></div>
                      <span className="ml-4 text-teal-500 font-semibold">Searching...</span>
                    </div>
                  ) : error ? (
                    <div className="text-red-600">{error}</div>
                  ) : results.length === 0 ? (
                    <div className="text-stone-400">No results found.</div>
                  ) : (
                    results.map((item, idx) => (
                      <button
                        key={item.id || item.name}
                        className={`p-4 rounded-lg font-semibold flex items-center gap-3 transition-colors w-full text-left ${selectedIndex === idx ? 'bg-teal-600 text-white' : 'text-stone-600 hover:bg-stone-100'}`}
                        onClick={() => handleResultClick(idx)}
                      >
                        {item.name}
                      </button>
                    ))
                  )}
                </nav>
              </div>
            </aside>
            {/* Right Column: Detail View for the selected result */}
            <section className="flex-1 p-4 md:p-8">
              {loading ? (
                <div className="flex items-center justify-center min-h-[300px]">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500"></div>
                  <span className="ml-4 text-teal-500 font-semibold">Loading...</span>
                </div>
              ) : selected ? (
                <>
                  <h2 className="text-3xl font-extrabold mb-1 text-stone-800">{selected.name}</h2>
                  {selected.description && <p className="text-stone-500 mb-6">{selected.description}</p>}
                  {/* Show both video and image if available, or only one if filtered */}
                  {mediaType === 'video' ? (
                    <div className="aspect-video bg-black rounded-xl overflow-hidden flex items-center justify-center mb-8">
                      {selected.videoUrl ? (
                        <video
                          key={selected.videoUrl}
                          controls
                          className="w-full h-full object-contain"
                        >
                          <source src={selected.videoUrl} type="video/mp4" />
                          Your browser does not support the video tag.
                        </video>
                      ) : (
                        <span className="text-white text-lg font-medium">No video</span>
                      )}
                    </div>
                  ) : mediaType === 'image' ? (
                    <div className="aspect-video bg-stone-200 rounded-xl overflow-hidden flex items-center justify-center mb-8">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={selected.name}
                          className="w-full h-full object-contain"
                          onError={handleImgError}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-stone-200 rounded-xl">
                          <span className="text-stone-600 text-lg font-medium">No image</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                      {/* Video */}
                      <div className="aspect-video bg-black rounded-xl overflow-hidden flex items-center justify-center">
                        {selected.videoUrl ? (
                          <video
                            key={selected.videoUrl}
                            controls
                            className="w-full h-full object-contain"
                          >
                            <source src={selected.videoUrl} type="video/mp4" />
                            Your browser does not support the video tag.
                          </video>
                        ) : (
                          <span className="text-white text-lg font-medium">No video</span>
                        )}
                      </div>
                      {/* Image */}
                      <div className="aspect-video bg-stone-200 rounded-xl overflow-hidden flex items-center justify-center">
                        {imgSrc ? (
                          <img
                            src={imgSrc}
                            alt={selected.name}
                            className="w-full h-full object-contain"
                            onError={handleImgError}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-stone-200 rounded-xl">
                            <span className="text-stone-600 text-lg font-medium">No image</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-stone-400 text-lg flex items-center justify-center min-h-[200px]">Select a word/sign to see details.</div>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
};

export default SearchPage;