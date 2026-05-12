'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useAuth } from '@/lib/auth-context';
import { ArrowRight, Eye, EyeOff, Loader2, Sparkles } from 'lucide-react';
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
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-[#0d0404]">
      {/* Background Effect */}
      <div className="bg-mesh opacity-40" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] aspect-square rounded-full opacity-20 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #dc143c 0%, transparent 70%)' }}
      />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-3 mb-8 group">
            <Image 
              src="/instantstore logo.png" 
              alt="Instant Store Logo" 
              width={48} 
              height={48} 
              className="rounded-2xl shadow-xl shadow-crimson-900/40 group-hover:scale-110 transition-transform"
            />
            <span className="text-2xl font-bold tracking-tight text-white">Instant Store</span>
          </Link>
          <div className="flex items-center justify-center gap-2 mb-2">
            <h1 className="text-3xl font-black text-white tracking-tight">Create Account</h1>
          </div>
          <p className="text-[#a8908a] font-medium">Join 2,000+ sellers worldwide</p>
        </div>

        <div className="glass-card p-10 border-[#dc143c]/10">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-[#dc143c] mb-2 uppercase tracking-widest">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ex. John Doe"
                className="input-field !bg-white/[0.02] border-white/5 focus:border-[#dc143c]/50 text-white font-medium"
                id="signup-fullname"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#dc143c] mb-2 uppercase tracking-widest">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="input-field !bg-white/[0.02] border-white/5 focus:border-[#dc143c]/50 text-white font-medium"
                id="signup-email"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#dc143c] mb-2 uppercase tracking-widest">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 00000 00000"
                className="input-field !bg-white/[0.02] border-white/5 focus:border-[#dc143c]/50 text-white font-medium"
                id="signup-phone"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#dc143c] mb-2 uppercase tracking-widest">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="input-field !bg-white/[0.02] border-white/5 focus:border-[#dc143c]/50 text-white font-medium pr-12"
                  id="signup-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button type="submit" className="btn-primary w-full !py-4 group font-bold" disabled={loading} id="signup-submit">
              {loading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <>
                  Start Your Store 
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/5"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-widest">
              <span className="bg-[#0d0404] px-4 text-[#a8908a] font-bold">Or</span>
            </div>
          </div>

          <button 
            type="button" 
            onClick={handleGoogleSignIn}
            className="w-full py-4 rounded-2xl bg-white/[0.02] border border-white/5 text-white font-bold flex items-center justify-center gap-3 hover:bg-white/[0.05] transition-all"
            disabled={loading}
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
            Continue with Google
          </button>

          <div className="mt-10 pt-8 border-t border-white/5 text-center">
            <p className="text-[#a8908a] font-medium">
              Already have an account?{' '}
              <Link href="/login" className="text-white font-bold hover:text-[#dc143c] transition-colors ml-1">
                Login Here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
