'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Store, ArrowLeft, Mail, Loader2, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import Image from 'next/image';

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
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex items-center justify-center p-4 relative">
      {/* Background Effect */}
      <div className="bg-mesh opacity-40" />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-6 group">
            <Image 
              src="/instantstore logo.png" 
              alt="Instant Store Logo" 
              width={40} 
              height={40} 
              className="rounded-xl shadow-sm group-hover:scale-105 transition-transform"
            />
            <span className="text-xl font-extrabold tracking-tight text-slate-900">Instant Store</span>
          </Link>
          <h1 className="text-2xl font-extrabold text-slate-800 mb-2 uppercase tracking-tight">Reset password</h1>
          <p className="text-slate-500 text-sm font-bold">We&apos;ll send you a reset link</p>
        </div>

        <div className="glass-card p-8 bg-white border border-slate-200 shadow-xl">
          {sent ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={32} className="text-emerald-600 animate-pulse" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">Check your inbox</h3>
              <p className="text-sm text-slate-500 mb-6 font-bold leading-relaxed">
                We sent a password reset link to <br />
                <span className="text-slate-800 font-extrabold font-mono">{email}</span>
              </p>
              <Link href="/login" className="btn-primary cursor-pointer w-full !py-3.5">
                <ArrowLeft size={16} /> <span>Back to Login</span>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-indigo-650 mb-2 uppercase tracking-widest">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input-field pl-11 border-slate-200 font-bold"
                    id="reset-email"
                  />
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
              <button type="submit" className="btn-primary w-full !py-3.5 cursor-pointer" disabled={loading} id="reset-submit">
                {loading ? <Loader2 size={18} className="animate-spin" /> : 'Send Reset Link'}
              </button>
              <div className="text-center">
                <Link href="/login" className="text-xs font-bold text-slate-500 hover:text-indigo-650 transition-colors">
                  <ArrowLeft size={12} className="inline mr-1" /> Back to login
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
