'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Store, ArrowLeft, Mail, Loader2, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const { resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email');
      return;
    }
    setLoading(true);
    try {
      await resetPassword(email);
      setSent(true);
      toast.success('Reset email sent!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--bg-primary)]">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6 hover:opacity-80 transition-opacity">
            <div className="w-8 h-8 bg-[var(--accent-indigo)] rounded-lg flex items-center justify-center">
              <Store size={18} className="text-white" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-[var(--fg-primary)]">Instant Store</span>
          </Link>
          <h1 className="text-2xl font-extrabold text-[var(--fg-primary)] mb-2">Reset Password</h1>
          <p className="text-sm text-slate-500 font-medium">We&apos;ll send you a link to reset it</p>
        </div>

        <div className="bg-white border border-[var(--card-border)] rounded-lg p-6 sm:p-8 shadow-sm">
          {sent ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-full bg-[var(--accent-emerald)]/10 border border-[var(--accent-emerald)]/20 flex items-center justify-center mx-auto mb-6">
                <CheckCircle size={32} className="text-[var(--accent-emerald)]" />
              </div>
              <h3 className="text-xl font-extrabold text-[var(--fg-primary)] mb-3">Check your inbox</h3>
              <p className="text-slate-500 font-medium mb-8">
                We sent a password reset link to <br />
                <span className="text-[var(--fg-primary)] font-bold">{email}</span>
              </p>
              <Link href="/login" className="btn-primary w-full flex items-center justify-center gap-2 !py-3.5">
                <ArrowLeft size={16} />
                Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-[var(--accent-indigo)] mb-1.5 uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input-field pl-10"
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn-primary w-full !py-3.5 flex items-center justify-center gap-2" disabled={loading}>
                {loading ? <Loader2 size={18} className="animate-spin" /> : 'Send Reset Link'}
              </button>
              
              <div className="text-center pt-2">
                <Link href="/login" className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-[var(--accent-indigo)] transition-colors">
                  <ArrowLeft size={14} />
                  Back to login
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
