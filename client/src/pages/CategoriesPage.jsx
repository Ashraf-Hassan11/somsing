import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCategoryStore } from '../store/categoryStore';

// Helper to select an icon based on category name
const CategoryIcon = ({ category }) => {
  const icons = {
    family: '👨‍👩‍👧‍👦',
    greetings: '👋',
    food: '🍔',
    animals: '🐘',
    numbers: '🔢',
    questions: '❓',
    colors: '🎨',
    emotions: '😊',
    places: '🏞️',
    actions: '🏃‍♂️',
    body: '💪',
    clothing: '👕',
    time: '⏰',
    weather: '☀️',
    people: '👥',
    pronoun: '👤',
    nature: '🌳',
    objects: '📦',
    adjectives: '✨',
    verbs: '🗣️',
    default: '📚'
  };
  const lowerCaseCategory = category.toLowerCase();
  const icon = Object.keys(icons).find(key => lowerCaseCategory.includes(key)) || 'default';
  return <span className="text-4xl">{icons[icon]}</span>;
};

const CategoryCard = ({ category }) => {
  // Capitalize first letter of each word in category name
  const capitalizeWords = (str) => {
    return str.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <Link 
      to={`/category/${category.name.toLowerCase()}`} 
      className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 flex flex-col justify-between hover:shadow-lg hover:scale-105 transition-all duration-300 ease-in-out"
    >
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-stone-800">{capitalizeWords(category.name)}</h2>
          <CategoryIcon category={category.name} />
        </div>
        <p className="text-stone-500 text-sm mb-4">{category.count} words/signs</p>
      </div>
      <div className="w-full bg-stone-200 rounded-full h-2.5">
        <div className="bg-teal-500 h-2.5 rounded-full" style={{ width: `${Math.min(100, category.count)}%` }}></div>
      </div>
    </Link>
  );
};

const SkeletonCard = () => (
  <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 animate-pulse">
    <div className="h-6 bg-stone-200 rounded w-3/4 mb-4"></div>
    <div className="h-4 bg-stone-200 rounded w-1/2 mb-4"></div>
    <div className="h-2.5 bg-stone-200 rounded-full"></div>
  </div>
);

const CategoriesPage = () => {
  const { categories, fetchCategories, loading, error } = useCategoryStore();
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const filteredCategories = categories.filter(cat =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="bg-stone-50 min-h-screen">
      <div className="container mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-extrabold text-stone-800 mb-3">All Categories</h1>
          <p className="text-lg text-stone-600">Explore a wide range of topics in Somali Sign Language.</p>
        </div>
        
        <div className="mb-12 max-w-2xl mx-auto">
          <div className="relative">
            <input
              type="search"
              placeholder="Search for categories (e.g., 'Food', 'Animals')"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 text-stone-800 bg-white rounded-full border-2 border-stone-200 focus:outline-none focus:ring-4 focus:ring-teal-200 transition-shadow shadow-sm"
            />
            <svg className="w-6 h-6 text-stone-400 absolute top-1/2 left-4 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
            </svg>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : error ? (
          <div className="text-center text-red-600 bg-red-50 p-8 rounded-2xl">
            <h2 className="text-2xl font-bold mb-2">Something went wrong</h2>
            <p>{error}</p>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="text-center text-stone-500 bg-white p-12 rounded-2xl">
            <h2 className="text-2xl font-bold mb-2">No categories found</h2>
            <p>No categories matched your search term "{searchTerm}".</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCategories.map((cat) => (
              <CategoryCard key={cat.name} category={cat} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default CategoriesPage;
