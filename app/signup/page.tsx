'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Rocket, ArrowRight, Eye, EyeOff, Loader2, Sparkles, Gem } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SignupPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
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
      toast.success('Welcome to the commercial elite');
      router.push('/dashboard');
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error.message || 'Onboarding failed');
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
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#dc143c] to-[#800000] flex items-center justify-center shadow-2xl shadow-crimson-900/40 group-hover:rotate-6 transition-transform">
              <Rocket size={28} className="text-white" />
            </div>
            <div className="flex flex-col items-start">
               <span className="text-2xl font-black tracking-tight text-white leading-none">Instant Store</span>
               <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#dc143c] mt-1.5">Commerce Elite</span>
            </div>
          </Link>
          <div className="flex items-center justify-center gap-2 mb-2">
            <Gem size={16} className="text-[#dc143c]" />
            <h1 className="text-4xl font-black text-white tracking-tight">Join the Elite</h1>
          </div>
          <p className="text-[#a8908a] font-bold uppercase tracking-widest text-[10px]">Begin your commercial sovereignty</p>
        </div>

        <div className="glass-card p-10 border-[#dc143c]/10">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-[10px] font-black text-[#dc143c] mb-2 uppercase tracking-[0.2em]">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ex. John Sterling"
                className="input-field !bg-white/[0.02] border-white/5 focus:border-[#dc143c]/50 text-white font-bold"
                id="signup-fullname"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-[#dc143c] mb-2 uppercase tracking-[0.2em]">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="input-field !bg-white/[0.02] border-white/5 focus:border-[#dc143c]/50 text-white font-bold"
                id="signup-email"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-[#dc143c] mb-2 uppercase tracking-[0.2em]">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 00000 00000"
                className="input-field !bg-white/[0.02] border-white/5 focus:border-[#dc143c]/50 text-white font-bold"
                id="signup-phone"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-[#dc143c] mb-2 uppercase tracking-[0.2em]">Secret Key</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="input-field !bg-white/[0.02] border-white/5 focus:border-[#dc143c]/50 text-white font-bold pr-12"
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
            <button type="submit" className="btn-primary w-full !py-5 group text-lg font-black" disabled={loading} id="signup-submit">
              {loading ? (
                <Loader2 size={24} className="animate-spin" />
              ) : (
                <>
                  Commence Journey 
                  <ArrowRight size={22} className="group-hover:translate-x-2 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-10 pt-8 border-t border-white/5 text-center">
            <p className="text-[#a8908a] font-bold text-sm">
              Already a member?{' '}
              <Link href="/login" className="text-white font-black hover:text-[#dc143c] transition-colors uppercase tracking-widest text-xs ml-2">
                Login Here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
