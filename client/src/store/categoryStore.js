import { create } from 'zustand';
import api from '../api';

export const useCategoryStore = create((set, get) => ({
  categories: JSON.parse(localStorage.getItem('categories')) || [],
  lastFetched: localStorage.getItem('categoriesFetchedAt') || null,
  loading: false,
  error: null,

  fetchCategories: async (forceRefresh = false) => {
    set({ loading: true, error: null });
    const now = Date.now();
    const lastFetched = get().lastFetched;
    if (!forceRefresh && lastFetched && now - lastFetched < 10 * 60 * 1000 && get().categories.length > 0) {
      set({ loading: false });
      return get().categories;
    }
    try {
      const res = await api.get('/categories');
      set({ categories: res.data, lastFetched: now, loading: false, error: null });
      localStorage.setItem('categories', JSON.stringify(res.data));
      localStorage.setItem('categoriesFetchedAt', now);
      return res.data;
    } catch (err) {
      set({ error: err?.response?.data?.message || err.message || 'Failed to fetch categories', loading: false });
      return [];
    }
  },
})); 