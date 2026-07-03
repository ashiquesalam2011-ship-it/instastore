'use client';

import { useAuth } from '@/lib/auth-context';
import { useState } from 'react';
import { updateProfile, updatePassword } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Settings, User, Lock, Save, Loader2, Bell } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { user, userData } = useAuth();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState(userData?.phone || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const handleSaveProfile = async () => {
    if (!user) return;
    setSavingProfile(true);
    try {
      await updateProfile(user, { displayName });
      await updateDoc(doc(db, 'users', user.uid), {
        fullName: displayName,
        phone,
      });
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    }
    setSavingProfile(false);
  };

  const handleChangePassword = async () => {
    if (!user) return;
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setSavingPassword(true);
    try {
      await updatePassword(user, newPassword);
      toast.success('Password changed!');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error.message || 'Failed to change password. You may need to re-login first.');
    }
    setSavingPassword(false);
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 uppercase tracking-tight">Settings</h1>
        <p className="text-slate-500 text-sm mt-1 font-bold">Manage your account settings</p>
      </div>

      <div className="space-y-6 max-w-2xl">
        {/* Profile Settings */}
        <div className="glass-card p-6 bg-white border border-slate-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
              <User size={18} className="text-indigo-600" />
            </div>
            <h2 className="text-lg font-bold text-slate-800">Profile</h2>
          </div>
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-indigo-650 mb-2 uppercase tracking-widest">Full Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="input-field border-slate-200 font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-indigo-650 mb-2 uppercase tracking-widest">Email</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="input-field opacity-50 cursor-not-allowed bg-slate-50 border-slate-200 font-bold text-slate-500"
              />
              <p className="text-[10px] text-slate-400 font-bold mt-1.5">Email address cannot be changed</p>
            </div>
            <div>
              <label className="block text-xs font-bold text-indigo-650 mb-2 uppercase tracking-widest">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-field border-slate-200 font-bold"
              />
            </div>
            <button onClick={handleSaveProfile} className="btn-primary cursor-pointer" disabled={savingProfile}>
              {savingProfile ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              <span>Save Profile</span>
            </button>
          </div>
        </div>

        {/* Password */}
        <div className="glass-card p-6 bg-white border border-slate-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center">
              <Lock size={18} className="text-amber-600" />
            </div>
            <h2 className="text-lg font-bold text-slate-800">Change Password</h2>
          </div>
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-indigo-650 mb-2 uppercase tracking-widest">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="input-field border-slate-200 font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-indigo-650 mb-2 uppercase tracking-widest">Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password"
                className="input-field border-slate-200 font-bold"
              />
            </div>
            <button onClick={handleChangePassword} className="btn-primary cursor-pointer" disabled={savingPassword}>
              {savingPassword ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
              <span>Change Password</span>
            </button>
          </div>
        </div>

        {/* Notifications */}
        <div className="glass-card p-6 bg-white border border-slate-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
              <Bell size={18} className="text-emerald-600" />
            </div>
            <h2 className="text-lg font-bold text-slate-800">Notifications</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <p className="text-sm font-bold text-slate-800">Email notifications</p>
                <p className="text-xs text-slate-500 font-bold">Receive order updates via email</p>
              </div>
              <div className="w-9 h-5 rounded-full bg-indigo-600 p-0.5 cursor-pointer">
                <div className="w-4 h-4 rounded-full bg-white translate-x-4 transition-transform" />
              </div>
            </div>
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <p className="text-sm font-bold text-slate-800">WhatsApp alerts</p>
                <p className="text-xs text-slate-500 font-bold">Get notified on WhatsApp for new orders</p>
              </div>
              <div className="w-9 h-5 rounded-full bg-indigo-600 p-0.5 cursor-pointer">
                <div className="w-4 h-4 rounded-full bg-white translate-x-4 transition-transform" />
              </div>
            </div>
          </div>
        </div>

        {/* Account Info */}
        <div className="glass-card p-6 bg-white border border-slate-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center">
              <Settings size={18} className="text-red-650" />
            </div>
            <h2 className="text-lg font-bold text-slate-800">Account</h2>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-red-600">Delete Account</p>
                <p className="text-xs text-slate-500 font-bold">Permanently delete your account and all data</p>
              </div>
              <button className="px-4 py-2 text-xs font-bold text-red-600 border border-red-200 rounded-xl hover:bg-red-50 transition-colors cursor-pointer bg-white">
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
