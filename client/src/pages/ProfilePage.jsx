import React, { useEffect, useState } from 'react';
import api from '../api';
import { toast } from 'react-toastify';

const ProfilePage = () => {
  const [profile, setProfile] = useState({ fullName: '', email: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  // Change password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/users/profile');
        setProfile({
          fullName: res.data.user.fullName,
          email: res.data.user.email,
        });
        setLoading(false);
      } catch {
        setError('Failed to load profile');
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setProfile((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.patch('/users/profile', {
        fullName: profile.fullName,
        email: profile.email,
      });
      setProfile({
        fullName: res.data.user.fullName,
        email: res.data.user.email,
      });
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setChangingPassword(true);
    try {
      await api.put('/users/change-password', {
        currentPassword,
        newPassword,
      });
      toast.success('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) return <main className="bg-stone-50 min-h-screen flex items-center justify-center"><div>Loading...</div></main>;
  if (error) return <main className="bg-stone-50 min-h-screen flex items-center justify-center"><div className="text-red-600">{error}</div></main>;

  return (
    <main className="bg-stone-50 min-h-screen">
      <div className="container mx-auto max-w-4xl px-6 py-12">
        <h1 className="text-4xl font-bold text-stone-800 mb-8">Account Settings</h1>
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-stone-200">
          {/* Tab Navigation */}
          <div className="border-b border-stone-200">
            <nav className="-mb-px flex space-x-8">
              <button type="button" onClick={() => setActiveTab('profile')} className={`py-4 px-1 border-b-2 font-bold text-lg ${activeTab === 'profile' ? 'border-teal-500 text-teal-600' : 'border-transparent text-stone-500 hover:text-stone-700'}`}>Profile</button>
              <button type="button" onClick={() => setActiveTab('security')} className={`py-4 px-1 border-b-2 font-semibold text-lg ${activeTab === 'security' ? 'border-teal-500 text-teal-600' : 'border-transparent text-stone-500 hover:text-stone-700'}`}>Security</button>
              <button type="button" onClick={() => setActiveTab('account')} className={`py-4 px-1 border-b-2 font-semibold text-lg ${activeTab === 'account' ? 'border-teal-500 text-teal-600' : 'border-transparent text-stone-500 hover:text-stone-700'}`}>Account</button>
            </nav>
          </div>
          {/* Tab Content: Profile Details */}
          {activeTab === 'profile' && (
          <div className="pt-8">
            <h2 className="text-2xl font-bold text-stone-800">Profile Details</h2>
            <p className="text-stone-600 mt-1">Update your personal information.</p>
              <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
              <div className="flex items-center gap-6">
                  <img src={`https://placehold.co/96x96/e0f2fe/115e59?text=${profile.fullName ? profile.fullName[0].toUpperCase() : 'A'}`} className="w-24 h-24 rounded-full" alt="User Avatar" />
              </div>
              <div>
                <label htmlFor="full-name" className="block text-sm font-semibold text-stone-700 mb-1.5">Full Name</label>
                  <input type="text" id="full-name" name="fullName" value={profile.fullName} onChange={handleChange} className="w-full max-w-sm px-4 py-3 bg-stone-100 border-2 border-stone-200 rounded-lg focus:outline-none focus:ring-4 focus:ring-teal-200 transition-shadow" />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-stone-700 mb-1.5">Email Address</label>
                  <input type="email" id="email" name="email" value={profile.email} onChange={handleChange} className="w-full max-w-sm px-4 py-3 bg-stone-100 border-2 border-stone-200 rounded-lg focus:outline-none focus:ring-4 focus:ring-teal-200 transition-shadow" />
              </div>
              <div className="pt-2">
                  <button type="submit" className="bg-teal-500 text-white font-bold px-8 py-3 rounded-lg hover:bg-teal-600 transition-colors shadow-md" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
              </div>
            </form>
          </div>
          )}
          {/* Security Tab Content */}
          {activeTab === 'security' && (
            <div className="pt-8 max-w-xl mx-auto">
              <h2 className="text-2xl font-bold text-stone-800 mb-2">Change Password</h2>
              <p className="text-stone-600 mb-6">For your security, we recommend using a strong password.</p>
              <form className="space-y-6 bg-stone-50 p-8 rounded-xl border border-stone-200 shadow-sm" onSubmit={handlePasswordChange}>
              <div>
                  <label htmlFor="current-password" className="block text-sm font-semibold text-stone-700 mb-1.5">
                    Current Password
                  </label>
                  <input
                    type="password"
                    id="current-password"
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-white border-2 border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-200 transition-shadow"
                    autoComplete="current-password"
                  />
              </div>
              <div>
                  <label htmlFor="new-password" className="block text-sm font-semibold text-stone-700 mb-1.5">
                    New Password
                  </label>
                  <input
                    type="password"
                    id="new-password"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-white border-2 border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-200 transition-shadow"
                    autoComplete="new-password"
                  />
              </div>
              <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full bg-teal-500 text-white font-bold py-3 rounded-lg hover:bg-teal-600 transition-all"
                    disabled={changingPassword}
                  >
                    {changingPassword ? 'Updating...' : 'Update Password'}
                  </button>
              </div>
            </form>
          </div>
          )}
          {/* Account Tab Content (hidden by default) */}
          {activeTab === 'account' && (
            <div className="pt-8">
            <h2 className="text-2xl font-bold text-red-600">Danger Zone</h2>
            <div className="mt-4 p-6 border border-red-300 bg-red-50 rounded-lg">
              <h3 className="font-bold text-red-800">Delete Your Account</h3>
              <p className="mt-1 text-red-700">Once you delete your account, there is no going back. All of your data will be permanently removed. Please be certain.</p>
              <button type="button" className="mt-4 bg-red-600 text-white font-bold px-6 py-3 rounded-lg hover:bg-red-700">Delete My Account</button>
            </div>
          </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default ProfilePage;