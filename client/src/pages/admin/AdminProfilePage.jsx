import React, { useEffect, useState } from 'react';
import api from '../../api';
import { useNavigate } from 'react-router-dom';

const AdminProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/users/profile');
        setProfile(res.data.user);
        setLoading(false);
      } catch {
        setError('Failed to load profile');
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) return <main className="bg-stone-50 min-h-screen flex items-center justify-center"><div>Loading...</div></main>;
  if (error) return <main className="bg-stone-50 min-h-screen flex items-center justify-center"><div className="text-red-600">{error}</div></main>;

  if (!profile || profile.role !== 'admin') {
    return (
      <main className="bg-stone-50 min-h-screen flex items-center justify-center">
        <div className="bg-white p-8 rounded-xl shadow-lg border border-stone-200 text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-2">Access Denied</h1>
          <p className="text-stone-600">This page is for admin users only.</p>
          <button onClick={() => navigate('/profile')} className="mt-6 bg-teal-500 text-white px-6 py-2 rounded-lg font-semibold hover:bg-teal-600">Go to Profile</button>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-stone-50 min-h-screen">
      <div className="container mx-auto max-w-2xl px-6 py-12">
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-stone-200">
          <div className="flex items-center gap-6 mb-8">
            <img src={`https://placehold.co/96x96/e0f2fe/115e59?text=${profile.fullName ? profile.fullName[0].toUpperCase() : 'A'}`} className="w-24 h-24 rounded-full" alt="Admin Avatar" />
            <div>
              <h1 className="text-3xl font-bold text-stone-800 mb-1">{profile.fullName}</h1>
              <div className="inline-block bg-teal-600 text-white px-3 py-1 rounded-full text-xs font-bold mb-2">Admin</div>
              <div className="text-stone-500 text-sm">{profile.email}</div>
            </div>
          </div>
          <div className="mb-8">
            <h2 className="text-xl font-bold text-stone-800 mb-2">Admin Tools</h2>
            <ul className="list-disc ml-6 text-stone-700 space-y-1">
              <li><a href="/admin" className="text-teal-600 hover:underline">Dashboard</a></li>
              <li><a href="/admin/media" className="text-teal-600 hover:underline">Manage Media</a></li>
              <li><a href="/admin/upload" className="text-teal-600 hover:underline">Upload Media</a></li>
              {/* Add more admin links/tools here */}
            </ul>
          </div>
          <div className="bg-teal-50 border-l-4 border-teal-400 p-4 rounded mb-6">
            <h3 className="font-bold text-teal-700 mb-1">Welcome, Admin!</h3>
            <p className="text-teal-800">You have full access to manage users, media, and categories. Use the tools above to keep the dictionary up to date and organized.</p>
          </div>
          <button
            onClick={() => navigate('/profile')}
            className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg font-semibold hover:bg-gray-300"
          >
            Go to User Profile
          </button>
        </div>
      </div>
    </main>
  );
};

export default AdminProfilePage; 