import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';

const Header = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  // Close menu on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    }
    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showMenu]);

  const handleLogout = () => {
    logout();
    setShowMenu(false);
    navigate('/login');
  };

  return (
    <header className="sticky top-0 bg-white/90 backdrop-blur-lg z-50 border-b border-stone-200">
      <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold text-teal-500">SomSign</Link>
        <div className="hidden md:flex items-center space-x-8 text-stone-700 font-semibold">
          {isAuthenticated && user?.role === 'admin' && (
            <>
              <Link to="/admin" className="hover:text-teal-500 transition-colors">Admin Dashboard</Link>
              <Link to="/admin/upload" className="hover:text-teal-500 transition-colors">Upload Media</Link>
              <Link to="/admin/media" className="hover:text-teal-500 transition-colors">Manage Media</Link>
            </>
          )}
          {isAuthenticated && user?.role === 'user' && (
            <>
          <Link to="/search" className="hover:text-teal-500 transition-colors">Search</Link>
          <Link to="/categories" className="hover:text-teal-500 transition-colors">Categories</Link>
              <Link to="/profile" className="hover:text-teal-500 transition-colors">Profile</Link>
            </>
          )}
        </div>
        {!isAuthenticated && (
          <div className="flex items-center space-x-4">
            <Link to="/login" className="bg-teal-500 text-white font-bold px-6 py-2.5 rounded-lg hover:bg-teal-600 transition-colors">
              Login
            </Link>
            <Link to="/register" className="bg-white text-teal-600 font-bold px-6 py-2.5 rounded-lg border border-teal-500 hover:bg-teal-50 transition-colors">
              Register
            </Link>
          </div>
        )}
        {isAuthenticated && (
          <div className="relative" ref={menuRef}>
            <button
              className="flex items-center gap-2 focus:outline-none"
              onClick={() => setShowMenu((v) => !v)}
              aria-label="User menu"
            >
              <span className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-600 font-bold text-lg border-2 border-teal-200">
                {user?.fullName ? user.fullName[0].toUpperCase() : "👤"}
              </span>
            </button>
            {showMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-stone-200 z-50">
                <div className="p-4 border-b border-stone-100">
                  <div className="font-bold text-stone-800">{user?.fullName || 'Profile'}</div>
                  <div className="text-sm text-stone-500">{user?.email}</div>
                  <div className="text-xs text-stone-400 mt-1">{user?.role === 'admin' ? 'Admin' : 'User'}</div>
                </div>
                {user?.role === 'user' && (
                <Link
                  to="/profile"
                  className="block px-4 py-3 hover:bg-stone-100 text-stone-700 font-semibold"
                  onClick={() => setShowMenu(false)}
                >
                  Profile
                </Link>
                )}
                {user?.role === 'admin' && (
                <Link
                  to="/admin/profile"
                  className="block px-4 py-3 hover:bg-stone-100 text-stone-700 font-semibold"
                  onClick={() => setShowMenu(false)}
                >
                  Admin Profile
                </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-3 hover:bg-stone-100 text-red-600 font-semibold"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;