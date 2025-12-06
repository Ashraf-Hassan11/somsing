import {create} from "zustand";
import api from "../api";

export const useAuth = create((set) => ({
  user: JSON.parse(localStorage.getItem("user")) || null,
  token: localStorage.getItem("token") || null,
  isAuthenticated: !!localStorage.getItem("token"),

  login: async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    const { token, user } = res.data;
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    set({ user, token, isAuthenticated: true });
    return user;
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    set({ user: null, token: null, isAuthenticated: false });
  },

  fetchUser: async () => {
    try {
      const res = await api.get("/users/profile");
      localStorage.setItem("user", JSON.stringify(res.data.user));
      set({ user: res.data.user, isAuthenticated: true });
    } catch {
      localStorage.removeItem("user");
      set({ user: null, isAuthenticated: false });
    }
  },
})); 