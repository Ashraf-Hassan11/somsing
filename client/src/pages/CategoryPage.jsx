import React, { useEffect, useState, useRef, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useWordStore } from '../store/wordStore';

const DEBOUNCE_MS = 350;

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')   // Use hyphens, not underscores
    .replace(/-+/g, '-')           // Collapse multiple hyphens
    .replace(/^-+|-+$/g, '');      // Trim leading/trailing hyphens
}

// Smart image hook that prefers DB path but falls back to guessing extensions
const useImageWithFallback = (word) => {
  const [src, setSrc] = React.useState(null);
  const [errorCount, setErrorCount] = React.useState(0);

  const possibleUrls = React.useMemo(() => {
    if (!word) return [];
    // Priority: 1. DB path, 2. Fallback extensions
    const urls = [];
    if (word.imageUrl) {
      urls.push(word.imageUrl.startsWith('/') ? word.imageUrl : '/' + word.imageUrl);
    }
    if (word.name) {
      const slug = slugify(word.name);
      urls.push(`/resources/images/${slug}.jpeg`);
      urls.push(`/resources/images/${slug}.jpg`);
      urls.push(`/resources/images/${slug}.png`);
    }
    // Return unique URLs
    return [...new Set(urls)];
  }, [word]);

  React.useEffect(() => {
    if (possibleUrls.length > 0) {
      setSrc(possibleUrls[0]);
    } else {
      setSrc(null);
    }
    setErrorCount(0);
  }, [possibleUrls]);

  const handleError = () => {
    const nextIndex = errorCount + 1;
    if (nextIndex < possibleUrls.length) {
      setSrc(possibleUrls[nextIndex]);
      setErrorCount(nextIndex);
    } else {
      setSrc(null); // No more fallbacks
    }
  };

  return [src, handleError];
};

const CategoryPage = () => {
  const { categoryName } = useParams();
  const { wordsByCategory, fetchWordsByCategory, loading, error } = useWordStore();
  // Merge all media for the category by name, assign imageUrl and videoUrl from DB paths
  const mergedWords = useMemo(() => {
    const rawWords = wordsByCategory[categoryName] || [];
    const merged = {};
    rawWords.forEach(item => {
      const key = item.name.toLowerCase();
      if (!merged[key]) {
        merged[key] = {
          ...item,
          imageUrl: null,
          videoUrl: null,
        };
      }
      if (item.mediaType === 'image') {
        merged[key].imageUrl = item.path;
      }
      if (item.mediaType === 'video') {
        merged[key].videoUrl = item.path;
      }
    });
    const arr = Object.values(merged);
    return arr;
  }, [wordsByCategory, categoryName]);
  const isLoading = loading[categoryName];
  const errorMsg = error[categoryName];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [search, setSearch] = useState('');
  const [filteredWords, setFilteredWords] = useState(mergedWords);
  const debounceRef = useRef();

  useEffect(() => {
    fetchWordsByCategory(categoryName);
    setSelectedIndex(0);
    setSearch('');
  }, [categoryName, fetchWordsByCategory]);

  // Debounced search for words in category
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (!search) {
        setFilteredWords(mergedWords);
        return;
      }
      const q = search.toLowerCase();
      setFilteredWords(
        mergedWords.filter(word => word.name.toLowerCase().includes(q))
      );
    }, DEBOUNCE_MS);
    // eslint-disable-next-line
  }, [search, mergedWords]);

  // Keep selectedIndex in bounds if filteredWords changes
  useEffect(() => {
    if (selectedIndex >= filteredWords.length) {
      setSelectedIndex(0);
    }
  }, [filteredWords, selectedIndex]);

  const selectedWord = filteredWords[selectedIndex];
  
  // Use the smart image hook
  const [imgSrc, handleImgError] = useImageWithFallback(selectedWord || {});

  // Helper for video URL
  function getVideoUrl(word) {
    if (word && word.videoUrl) return word.videoUrl.startsWith('/') ? word.videoUrl : '/' + word.videoUrl;
    if (word && word.name) return `/resources/videos/${slugify(word.name)}.mp4`;
    return null;
  }
  const videoSrc = getVideoUrl(selectedWord);

  return (
    <main className="bg-stone-50 min-h-screen pb-20">
      <div className="pt-16 pb-8">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-stone-800 text-center mb-10 tracking-tight">Browse {categoryName ? categoryName.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') : ''} Signs</h1>
        <div className="w-full max-w-screen-xl mx-auto bg-white p-6 sm:p-10 rounded-2xl shadow-xl my-0">
          <div className="flex flex-col md:flex-row">
          {/* Left Column: Word List */}
            <aside className="w-full md:w-1/3 lg:w-1/4 border-b md:border-b-0 md:border-r border-stone-200">
              <div className="p-4">
              <div className="relative mb-4">
                <input 
                  type="search" 
                  placeholder="Search in category..." 
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full pl-4 pr-10 py-2.5 bg-stone-50 border border-stone-300 rounded-lg text-sm focus:ring-teal-500 focus:border-teal-500"
                />
                  <svg className="w-4 h-4 text-stone-400 absolute top-1/2 right-3 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
              </div>
                <nav className="flex flex-col gap-1 max-h-[60vh] overflow-y-auto pr-1">
                  {isLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-teal-500"></div>
                      <span className="ml-4 text-teal-500 font-semibold">Loading...</span>
                    </div>
                  ) : errorMsg ? (
                    <div className="text-center text-red-500 py-8">{errorMsg}</div>
                  ) : filteredWords.length === 0 ? (
                    <div className="text-center text-stone-400 py-8">No words found in this category.</div>
                  ) : (
                    filteredWords.map((word, idx) => (
                      <button
                        key={word.id || word.name}
                        className={`p-4 rounded-lg font-semibold flex items-center gap-3 transition-colors w-full text-left ${selectedIndex === idx ? 'bg-teal-600 text-white' : 'text-stone-600 hover:bg-stone-100'}`}
                        onClick={() => setSelectedIndex(idx)}
                      >
                        <span className={selectedIndex === idx ? 'font-bold' : 'font-medium'}>{word.name}</span>
                        {word.partOfSpeech && (
                          <span className={`text-xs ${selectedIndex === idx ? 'text-teal-200' : 'text-stone-400'}`}>{word.partOfSpeech}</span>
                        )}
                      </button>
                    ))
                  )}
              </nav>
            </div>
          </aside>
            {/* Right Column: Media Detail */}
            <section className="flex-1 p-4 sm:p-8 md:p-12">
              {isLoading ? (
                <div className="flex items-center justify-center min-h-[300px]">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500"></div>
                  <span className="ml-4 text-teal-500 font-semibold">Loading...</span>
                </div>
              ) : selectedWord ? (
                <>
                  <h2 className="text-3xl font-bold mb-6 text-teal-700 capitalize text-center">{selectedWord.name}</h2>
                  <div className="flex flex-col lg:flex-row gap-8 items-start justify-center">
                    {/* Video Player (Primary) */}
                    <div className="w-full max-w-xl aspect-video bg-black rounded-xl flex items-center justify-center overflow-hidden shadow-lg">
                      {videoSrc ? (
                        <video controls key={videoSrc} className="w-full h-full object-contain">
                          <source src={videoSrc} type="video/mp4" />
                          Your browser does not support the video tag.
                        </video>
                      ) : (
                        <div className="flex items-center justify-center w-full h-full bg-stone-800">
                          <span className="text-white text-lg font-medium">No Video Available</span>
                        </div>
                      )}
                    </div>
                    {/* Illustrative Image (Secondary) */}
                    <div className="w-full max-w-xl aspect-video bg-stone-200 rounded-xl flex items-center justify-center overflow-hidden shadow-lg">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={selectedWord.name}
                          className="w-full h-full object-contain rounded-xl"
                          onError={handleImgError}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-stone-200 rounded-xl">
                          <span className="text-stone-600 text-lg font-medium">No image</span>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-stone-400 text-center">Select a word to see its sign.</div>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
};

export default CategoryPage;
