import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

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

const HomePage = () => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  // Sign of the Day state
  const [signOfDay, setSignOfDay] = useState(null);
  const [signLoading, setSignLoading] = useState(true);
  const [signError, setSignError] = useState(null);
  const [imgSrc, handleImgError] = useImageWithFallback(signOfDay || {});

  // Fetch random sign for Sign of the Day
  useEffect(() => {
    async function fetchRandomSign() {
      setSignLoading(true);
      setSignError(null);
      try {
        // Get all media, pick a random word (merge by name)
        const { data } = await api.get('/media');
        const merged = {};
        (data.data || []).forEach(item => {
          const key = item.name.toLowerCase();
          if (!merged[key]) {
            merged[key] = {
              ...item,
              imageUrl: null,
              videoUrl: null,
              description: item.description || '',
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
        const arr = Object.values(merged);
        if (arr.length === 0) {
          setSignOfDay(null);
        } else {
          // Pick a deterministic random sign based on day
          const today = new Date();
          const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
          const idx = seed % arr.length;
          setSignOfDay(arr[idx]);
        }
      } catch {
        setSignError('Failed to load sign of the day.');
        setSignOfDay(null);
      } finally {
        setSignLoading(false);
      }
    }
    fetchRandomSign();
  }, []);

  // Handle search submit
  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?search=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <div className="bg-stone-50">
      {/* Hero Section */}
      <section className="min-h-[80vh] flex items-center">
        <div className="container mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
          <div className="text-center md:text-left">
            <h1 className="text-5xl md:text-7xl font-bold text-stone-800 leading-tight">
              The Art of Communication, Redefined.
            </h1>
            <p className="mt-6 text-lg text-stone-600 max-w-lg mx-auto md:mx-0">
              Explore the beauty and nuance of Somali Sign Language with our comprehensive, community-driven dictionary.
            </p>
            <form onSubmit={handleSearch} className="mt-10 max-w-md mx-auto md:mx-0 flex flex-col sm:flex-row gap-3">
              <input 
                type="search" 
                placeholder="Search for a sign..." 
                className="w-full px-5 py-4 text-stone-800 bg-white rounded-lg border-2 border-stone-200 focus:outline-none focus:ring-4 focus:ring-teal-200 transition-shadow shadow-sm"
                value={query}
                onChange={e => setQuery(e.target.value)}
                autoComplete="off"
              />
              <button 
                type="submit" 
                className="bg-teal-500 text-white font-bold px-8 py-4 rounded-lg hover:bg-teal-600 transition-all shadow-md hover:shadow-lg"
                disabled={!query.trim()}
              >
                Search
              </button>
            </form>
          </div>
          <div className="hidden md:flex justify-center">
            <div className="w-96 h-96 bg-teal-100 rounded-full flex items-center justify-center shadow-inner">
              <span className="text-9xl text-teal-500">👋</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            <div className="p-6">
              <h3 className="text-2xl font-semibold text-teal-600">Visual Learning</h3>
              <p className="mt-2 text-stone-600">High-definition videos make learning new signs intuitive and easy.</p>
            </div>
            <div className="p-6">
              <h3 className="text-2xl font-semibold text-teal-600">Cultural Context</h3>
              <p className="mt-2 text-stone-600">Go beyond translation with notes on usage and cultural significance.</p>
            </div>
            <div className="p-6">
              <h3 className="text-2xl font-semibold text-teal-600">Community Powered</h3>
              <p className="mt-2 text-stone-600">An ever-growing dictionary, thanks to contributions from users like you.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Sign of the Day Section */}
      <section className="py-24">
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center gap-12">
          <div className="md:w-1/2">
            <h2 className="text-4xl font-bold text-stone-800 mb-4">Sign of the Day</h2>
            {signLoading ? (
              <div className="text-teal-500 text-lg font-semibold">Loading...</div>
            ) : signError ? (
              <div className="text-red-500 text-lg font-semibold">{signError}</div>
            ) : !signOfDay ? (
              <div className="text-stone-400 text-lg font-semibold">No sign available.</div>
            ) : (
              <>
                <h3 className="text-5xl font-bold text-teal-500 mb-4">{signOfDay.name}</h3>
                {signOfDay.description && <p className="text-stone-600 text-lg mb-6">{signOfDay.description}</p>}
                <Link to={`/search?search=${encodeURIComponent(signOfDay.name)}`} className="text-teal-600 font-bold text-lg hover:underline">Learn this sign →</Link>
              </>
            )}
          </div>
          <div className="md:w-1/2 w-full">
            <div className="aspect-video bg-stone-200 rounded-2xl shadow-lg flex items-center justify-center overflow-hidden">
              {signLoading ? (
                <div className="text-teal-400 font-semibold">Loading...</div>
              ) : signOfDay && (signOfDay.videoUrl || imgSrc) ? (
                signOfDay.videoUrl ? (
                  <video controls key={signOfDay.videoUrl} className="w-full h-full object-contain rounded-2xl">
                    <source src={signOfDay.videoUrl} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                ) : (
                  <img src={imgSrc} alt={signOfDay.name} className="w-full h-full object-contain rounded-2xl" onError={handleImgError} />
                )
              ) : (
                <span className="text-stone-500 font-semibold">No image</span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Browse by Category Section */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center text-stone-800 mb-12">Explore by Category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {['Colors', 'Greetings', 'Food', 'Animals', 'Numbers', 'Questions', 'Family', 'Emotions', 'Places', 'Actions'].map(category => (
              <Link to={`/category/${category.toLowerCase()}`} key={category} className="block p-6 bg-stone-100 rounded-xl shadow-sm hover:shadow-xl hover:scale-105 transition-all text-center border-2 border-transparent hover:border-teal-500">
                <h4 className="font-bold text-lg text-stone-700">{category}</h4>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="py-24 bg-teal-500">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">Ready to Dive In?</h2>
          <p className="text-teal-100 mb-8 max-w-xl mx-auto">Create a free account to contribute, save your favorite signs, and track your learning journey.</p>
          <Link to="/register" className="bg-white text-teal-600 font-bold px-8 py-4 rounded-lg hover:bg-teal-50 transition-colors shadow-lg">
            Create Your Account
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;