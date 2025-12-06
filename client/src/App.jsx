import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import CategoriesPage from './pages/CategoriesPage';
import CategoryPage from './pages/CategoryPage';
import AlphabetPage from './pages/AlphabetPage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import ProfilePage from './pages/ProfilePage';
import Dashboard from './pages/admin/Dashboard';
import MediaUpload from './pages/admin/MediaUpload';
import MediaManager from './pages/admin/MediaManager';
import AdminProfilePage from './pages/admin/AdminProfilePage';
import { useAuth } from './store/auth';

function RequireAdmin({ children }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!user || user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

function App() {
  return (
    <Router>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/category/:categoryName" element={<CategoryPage />} />
        <Route path="/alphabet/:letter" element={<AlphabetPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        {/* Admin routes */}
        <Route path="/admin" element={<RequireAdmin><Dashboard /></RequireAdmin>} />
        <Route path="/admin/upload" element={<RequireAdmin><MediaUpload /></RequireAdmin>} />
        <Route path="/admin/media" element={<RequireAdmin><MediaManager /></RequireAdmin>} />
        <Route path="/admin/profile" element={<RequireAdmin><AdminProfilePage /></RequireAdmin>} />
      </Routes>
      <Footer />
    </Router>
  );
}

export default App;
