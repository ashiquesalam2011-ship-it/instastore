'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useAuth } from '@/lib/auth-context';
import { ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SignupPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signup, signInWithGoogle } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !phone || !password) {
      toast.error('Please fill in all fields');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await signup(email, password, fullName, phone);
      toast.success('Account created successfully!');
      router.push('/dashboard');
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
      toast.success('Logged in successfully!');
      router.push('/dashboard');
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error.message || 'Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-slate-50/50">
      {/* Background Effect */}
      <div className="bg-mesh opacity-40" />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-8 group">
            <Image 
              src="/instantstore logo.png" 
              alt="Instant Store Logo" 
              width={40} 
              height={40} 
              className="rounded-xl shadow-sm group-hover:scale-105 transition-transform"
            />
            <span className="text-xl font-extrabold tracking-tight text-slate-900">Instant Store</span>
          </Link>
          <div className="flex items-center justify-center gap-2 mb-2">
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight uppercase">Create Account</h1>
          </div>
          <p className="text-slate-500 font-bold">Join 2,000+ sellers worldwide</p>
        </div>

        <div className="glass-card p-10 bg-white border border-slate-200 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-indigo-650 mb-2 uppercase tracking-widest">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ex. John Doe"
                className="input-field border-slate-200 font-bold"
                id="signup-fullname"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-indigo-650 mb-2 uppercase tracking-widest">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="input-field border-slate-200 font-bold"
                id="signup-email"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-indigo-650 mb-2 uppercase tracking-widest">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 00000 00000"
                className="input-field border-slate-200 font-bold"
                id="signup-phone"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-indigo-650 mb-2 uppercase tracking-widest">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="input-field border-slate-200 font-bold pr-12"
                  id="signup-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" className="btn-primary w-full !py-4 group font-bold cursor-pointer" disabled={loading} id="signup-submit">
              {loading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <>
                  <span>Start Your Store</span>
                  <ArrowRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-100"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-widest">
              <span className="bg-white px-4 text-slate-400 font-bold">Or</span>
            </div>
          </div>

          <button 
            type="button" 
            onClick={handleGoogleSignIn}
            className="w-full py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-bold flex items-center justify-center gap-3 hover:bg-slate-100 transition-all cursor-pointer shadow-sm"
            disabled={loading}
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
            <span>Continue with Google</span>
          </button>

          <div className="mt-10 pt-8 border-t border-slate-100 text-center">
            <p className="text-slate-500 font-bold">
              Already have an account?{' '}
              <Link href="/login" className="text-indigo-650 font-bold hover:text-indigo-700 transition-colors ml-1">
                Login Here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
