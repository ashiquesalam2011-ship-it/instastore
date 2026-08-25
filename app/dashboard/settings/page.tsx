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
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--fg-primary)] uppercase tracking-tight">Settings</h1>
        <p className="text-[var(--fg-secondary)] text-sm mt-1 font-bold">Manage your account settings</p>
      </div>

      <div className="space-y-6 max-w-2xl">
        {/* Profile Settings */}
        <div className="card p-6 bg-white border-[var(--border-color)]">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-[var(--accent-indigo-light)] border border-[var(--accent-indigo)]/20 flex items-center justify-center">
              <User size={18} className="text-[var(--accent-indigo)]" />
            </div>
            <h2 className="text-lg font-bold text-[var(--fg-primary)]">Profile</h2>
          </div>
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-[var(--accent-indigo)] mb-2 uppercase tracking-widest">Full Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--accent-indigo)] mb-2 uppercase tracking-widest">Email</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="input-field opacity-50 cursor-not-allowed bg-[var(--bg-surface)] text-[var(--fg-muted)]"
              />
              <p className="text-[10px] text-[var(--fg-muted)] font-bold mt-1.5">Email address cannot be changed</p>
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--accent-indigo)] mb-2 uppercase tracking-widest">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-field"
              />
            </div>
            <button onClick={handleSaveProfile} className="btn-primary cursor-pointer min-h-[44px] flex items-center justify-center gap-2 px-6" disabled={savingProfile}>
              {savingProfile ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              <span>Save Profile</span>
            </button>
          </div>
        </div>

        {/* Password */}
        <div className="card p-6 bg-white border-[var(--border-color)]">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-[var(--accent-amber-light)] border border-[#D97706]/20 flex items-center justify-center">
              <Lock size={18} className="text-[#D97706]" />
            </div>
            <h2 className="text-lg font-bold text-[var(--fg-primary)]">Change Password</h2>
          </div>
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-[var(--accent-indigo)] mb-2 uppercase tracking-widest">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--accent-indigo)] mb-2 uppercase tracking-widest">Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password"
                className="input-field"
              />
            </div>
            <button onClick={handleChangePassword} className="btn-primary cursor-pointer min-h-[44px] flex items-center justify-center gap-2 px-6" disabled={savingPassword}>
              {savingPassword ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
              <span>Change Password</span>
            </button>
          </div>
        </div>

        {/* Notifications */}
        <div className="card p-6 bg-white border-[var(--border-color)]">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-[var(--accent-emerald-light)] border border-[var(--accent-emerald)]/20 flex items-center justify-center">
              <Bell size={18} className="text-[var(--accent-emerald)]" />
            </div>
            <h2 className="text-lg font-bold text-[var(--fg-primary)]">Notifications</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] min-h-[44px]">
              <div>
                <p className="text-sm font-bold text-[var(--fg-primary)]">Email notifications</p>
                <p className="text-xs text-[var(--fg-secondary)] font-bold">Receive order updates via email</p>
              </div>
              <div className="w-11 h-6 rounded-full bg-[var(--accent-indigo)] p-0.5 cursor-pointer flex items-center min-h-[44px] min-w-[44px]">
                <div className="w-5 h-5 rounded-full bg-white translate-x-5 transition-transform" />
              </div>
            </div>
            <div className="flex items-center justify-between p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] min-h-[44px]">
              <div>
                <p className="text-sm font-bold text-[var(--fg-primary)]">WhatsApp alerts</p>
                <p className="text-xs text-[var(--fg-secondary)] font-bold">Get notified on WhatsApp for new orders</p>
              </div>
              <div className="w-11 h-6 rounded-full bg-[var(--accent-indigo)] p-0.5 cursor-pointer flex items-center min-h-[44px] min-w-[44px]">
                <div className="w-5 h-5 rounded-full bg-white translate-x-5 transition-transform" />
              </div>
            </div>
          </div>
        </div>

        {/* Account Info */}
        <div className="card p-6 bg-white border-[var(--border-color)]">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-[var(--accent-red-light)] border border-red-200 flex items-center justify-center">
              <Settings size={18} className="text-red-600" />
            </div>
            <h2 className="text-lg font-bold text-[var(--fg-primary)]">Account</h2>
          </div>
          <div className="p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-red-600">Delete Account</p>
                <p className="text-xs text-[var(--fg-secondary)] font-bold">Permanently delete your account and all data</p>
              </div>
              <button className="px-4 py-2 text-xs font-bold text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors cursor-pointer bg-white min-h-[44px]">
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
