import { create } from 'zustand';
import api from '../api';

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const useWordStore = create((set, get) => ({
  wordsByCategory: JSON.parse(localStorage.getItem('wordsByCategory')) || {},
  lastFetched: JSON.parse(localStorage.getItem('wordsFetchedAt')) || {},
  loading: {}, // loading state per category
  error: {},   // error state per category

  fetchWordsByCategory: async (category, forceRefresh = false) => {
    set({ loading: { ...get().loading, [category]: true }, error: { ...get().error, [category]: null } });
    const now = Date.now();
    const lastFetched = get().lastFetched[category];
    const words = get().wordsByCategory[category];
    if (!forceRefresh && lastFetched && now - lastFetched < 10 * 60 * 1000 && words && words.length > 0) {
      set({ loading: { ...get().loading, [category]: false } });
      return words;
    }
    try {
      const res = await api.get(`/media/category/${category}`);
      // Merge all media for a word by name, assign imageUrl and videoUrl from DB path
      const merged = {};
      (res.data || []).forEach(item => {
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
      const mergedArr = Object.values(merged);
      set({
        wordsByCategory: { ...get().wordsByCategory, [category]: mergedArr },
        lastFetched: { ...get().lastFetched, [category]: now },
        loading: { ...get().loading, [category]: false },
        error: { ...get().error, [category]: null },
      });
      localStorage.setItem('wordsByCategory', JSON.stringify({ ...get().wordsByCategory, [category]: mergedArr }));
      localStorage.setItem('wordsFetchedAt', JSON.stringify({ ...get().lastFetched, [category]: now }));
      return mergedArr;
    } catch {
      set({
        loading: { ...get().loading, [category]: false },
        error: { ...get().error, [category]: 'Failed to fetch words.' },
      });
      return [];
    }
  },

  invalidateCategory: (category) => {
    const { wordsByCategory, lastFetched } = get();
    if (wordsByCategory[category]) {
      delete wordsByCategory[category];
      delete lastFetched[category];
      localStorage.setItem('wordsByCategory', JSON.stringify(wordsByCategory));
      localStorage.setItem('wordsFetchedAt', JSON.stringify(lastFetched));
      set({ wordsByCategory: { ...wordsByCategory }, lastFetched: { ...lastFetched } });
      console.log(`Cache invalidated for category: ${category}`);
    }
  },
})); 