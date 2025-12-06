import { create } from 'zustand';
import api from '../api';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export const useDashboardStore = create((set, get) => ({
  // State
  stats: null,
  recentMedia: [],
  recentUsers: [],
  loading: false,
  error: null,
  lastFetched: null,

  // Actions
  fetchDashboardData: async (forceRefresh = false) => {
    const { lastFetched } = get();
    const now = Date.now();
    
    // Cache for 5 minutes unless force refresh
    if (!forceRefresh && lastFetched && now - lastFetched < 5 * 60 * 1000) {
      return;
    }

    set({ loading: true, error: null });

    try {
      // Fetch all data in parallel
      const [statsRes, mediaRes, usersRes] = await Promise.all([
        api.get('/media/stats'),
        api.get('/media?limit=5&sortBy=createdAt&sortOrder=desc'),
        api.get('/users?limit=5')
      ]);

      set({
        stats: statsRes.data,
        recentMedia: mediaRes.data.data || mediaRes.data || [],
        recentUsers: usersRes.data.data || usersRes.data || [],
        loading: false,
        lastFetched: now,
        error: null
      });
    } catch (err) {
      set({ 
        loading: false, 
        error: err?.response?.data?.message || 'Failed to load dashboard data' 
      });
      console.error('Dashboard fetch error:', err);
    }
  },

  // Clear cache and force refresh
  refreshDashboard: () => {
    set({ lastFetched: null });
    get().fetchDashboardData(true);
  },

  // Clear all data
  clearDashboard: () => {
    set({
      stats: null,
      recentMedia: [],
      recentUsers: [],
      loading: false,
      error: null,
      lastFetched: null
    });
  },

  // Update stats when new media is added
  updateStats: (newStats) => {
    set({ stats: newStats });
  },

  // Add new media to recent list
  addRecentMedia: (media) => {
    set(state => ({
      recentMedia: [media, ...state.recentMedia.slice(0, 4)] // Keep only 5 items
    }));
  },

  // Add new user to recent list
  addRecentUser: (user) => {
    set(state => ({
      recentUsers: [user, ...state.recentUsers.slice(0, 4)] // Keep only 5 items
    }));
  }
})); 