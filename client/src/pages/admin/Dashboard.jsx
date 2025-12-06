import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDashboardStore } from '../../store/dashboardStore';

const Dashboard = () => {
  const { 
    stats, 
    recentMedia, 
    recentUsers, 
    loading, 
    error, 
    fetchDashboardData 
  } = useDashboardStore();

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  if (loading) return <div className="p-8 text-lg min-h-screen flex items-center justify-center">Loading dashboard...</div>;
  if (error) return <div className="p-8 text-lg text-red-600 min-h-screen flex items-center justify-center">{error}</div>;

  return (
    <div className="p-4 max-w-7xl mx-auto min-h-screen">
      <h1 className="text-4xl font-bold text-gray-800 mb-8">Admin Dashboard</h1>
      
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Total Media</h3>
          <div className="text-4xl font-bold text-teal-600 mb-2">{stats?.total || 0}</div>
          <div className="text-base text-gray-500">
            {stats?.images || 0} images • {stats?.videos || 0} videos
          </div>
        </div>
        
        <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Total Users</h3>
          <div className="text-4xl font-bold text-teal-600 mb-2">{recentUsers.length}</div>
          <div className="text-base text-gray-500">Registered users</div>
        </div>
        
        <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Categories</h3>
          <div className="text-4xl font-bold text-teal-600 mb-2">{stats?.categories?.length || 0}</div>
          <div className="text-base text-gray-500">Active categories</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">Quick Actions</h2>
        <div className="flex gap-4 flex-wrap">
          <Link to="/admin/upload" className="bg-teal-600 text-white px-8 py-4 rounded-lg font-semibold text-base transition-all duration-200 shadow-md hover:bg-teal-700 hover:shadow-lg">
            Upload New Media
          </Link>
          <Link to="/admin/media" className="bg-white text-teal-600 px-8 py-4 rounded-lg font-semibold text-base border-2 border-teal-600 transition-all duration-200 shadow-md hover:bg-teal-50 hover:shadow-lg">
            Manage Media
          </Link>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Recent Media */}
        <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
          <h3 className="text-2xl font-bold text-gray-800 mb-6">Recent Media Uploads</h3>
          {recentMedia.length === 0 ? (
            <p className="text-gray-500 text-base">No media uploaded yet.</p>
          ) : (
            <div className="space-y-3">
              {recentMedia.slice(0, 5).map((media) => (
                <div key={media.id} className="p-4 border border-gray-200 rounded-lg flex justify-between items-center bg-gray-50">
                  <div>
                    <div className="font-semibold text-base text-gray-800 mb-1">{media.name}</div>
                    <div className="text-sm text-gray-500">
                      {media.category || 'Uncategorized'} • {media.mediaType}
                    </div>
                  </div>
                  <div className="text-sm text-gray-500 font-medium">
                    {new Date(media.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Users */}
        <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
          <h3 className="text-2xl font-bold text-gray-800 mb-6">Recent User Registrations</h3>
          {recentUsers.length === 0 ? (
            <p className="text-gray-500 text-base">No users registered yet.</p>
          ) : (
            <div className="space-y-3">
              {recentUsers.slice(0, 5).map((user) => (
                <div key={user.id} className="p-4 border border-gray-200 rounded-lg flex justify-between items-center bg-gray-50">
                  <div>
                    <div className="font-semibold text-base text-gray-800 mb-1">{user.fullName}</div>
                    <div className="text-sm text-gray-500">{user.email}</div>
                  </div>
                  <div className="text-sm text-gray-500 font-medium">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Category Distribution */}
      {stats?.categories && stats.categories.length > 0 && (
        <div className="mt-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Media by Category</h2>
          <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
            <div className="space-y-3">
              {stats.categories.slice(0, 5).map((cat, index) => (
                <div key={index} className="flex justify-between items-center p-4 border border-gray-200 rounded-lg bg-gray-50">
                  <span className="font-semibold text-base text-gray-800">{cat.category}</span>
                  <span className="text-gray-500 text-base font-medium">{cat.count} items</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard; 