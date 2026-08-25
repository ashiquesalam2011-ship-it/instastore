'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useAuth } from '@/lib/auth-context';
import { createStore, updateStore, getStoreBySlug } from '@/lib/store-operations';
import { ArrowRight, ArrowLeft, Eye, EyeOff, Loader2, Check, Store, Tag, Link2, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence, type Variants } from 'framer-motion';

export default function SignupPage() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [storeId, setStoreId] = useState<string | null>(null);

  // Step 1: User details
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Step 2: Store details
  const [storeName, setStoreName] = useState('');
  const [storeSlug, setStoreSlug] = useState('');
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [checkingSlug, setCheckingSlug] = useState(false);

  // Step 4: Payments & Contact
  const [upiId, setUpiId] = useState('');
  const [whatsapp, setWhatsapp] = useState('');

  const { signup, signInWithGoogle, user } = useAuth();
  const router = useRouter();

  // Debounced slug check
  useEffect(() => {
    if (!storeSlug) {
      setSlugAvailable(null);
      return;
    }
    const checkSlug = async () => {
      setCheckingSlug(true);
      try {
        const existing = await getStoreBySlug(storeSlug);
        setSlugAvailable(!existing);
      } catch (err) {
        setSlugAvailable(null);
      } finally {
        setCheckingSlug(false);
      }
    };
    const timeoutId = setTimeout(checkSlug, 500);
    return () => clearTimeout(timeoutId);
  }, [storeSlug]);

  const handleStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !phone || !password || !confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      if (!user) {
        await signup(email, password, fullName, phone);
      }
      toast.success("Account created! Let's set up your store.");
      setStep(2);
    } catch (err: any) {
      toast.error(err.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const handleStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeName || !storeSlug) {
      toast.error('Please fill in store details');
      return;
    }
    if (slugAvailable === false) {
      toast.error('Store link is not available');
      return;
    }
    if (!user) {
      toast.error('User not authenticated');
      return;
    }
    setLoading(true);
    try {
      const newStoreId = await createStore(user.uid, { name: storeName, slug: storeSlug });
      setStoreId(newStoreId);
      setStep(3);
    } catch (err: any) {
      toast.error(err.message || 'Failed to create store');
    } finally {
      setLoading(false);
    }
  };

  const handleStep3 = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(4);
  };

  const handleStep4 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeId) return;
    setLoading(true);
    try {
      await updateStore(storeId, { upiId, whatsapp });
      toast.success('Store setup complete!');
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(err.message || 'Failed to save details');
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
    } catch (err: any) {
      toast.error(err.message || 'Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  const slideVariants: Variants = {
    hiddenRight: { x: 50, opacity: 0 },
    hiddenLeft: { x: -50, opacity: 0 },
    visible: { x: 0, opacity: 1, transition: { type: 'spring' as const, stiffness: 300, damping: 30 } },
    exitRight: { x: 50, opacity: 0, transition: { ease: 'easeInOut' as const, duration: 0.2 } },
    exitLeft: { x: -50, opacity: 0, transition: { ease: 'easeInOut' as const, duration: 0.2 } },
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[var(--bg-primary)]">
      
      {/* Brand Header */}
      <Link href="/" className="inline-flex items-center gap-2 mb-8 hover:opacity-80 transition-opacity">
        <div className="w-8 h-8 bg-[var(--accent-indigo)] rounded-lg flex items-center justify-center">
          <Store size={18} className="text-white" />
        </div>
        <span className="text-xl font-extrabold tracking-tight text-[var(--fg-primary)]">Instant Store</span>
      </Link>

      <div className="w-full max-w-lg bg-white border border-[var(--card-border)] rounded-lg shadow-sm p-6 sm:p-8 overflow-hidden relative">
        
        {/* Progress Indicator */}
        <div className="flex gap-2 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <motion.div 
                className="h-full bg-[var(--accent-emerald)]"
                initial={{ width: 0 }}
                animate={{ width: step >= i ? '100%' : '0%' }}
                transition={{ duration: 0.4 }}
              />
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              variants={slideVariants}
              initial="hiddenRight"
              animate="visible"
              exit="exitLeft"
            >
              <div className="mb-6">
                <h1 className="text-2xl font-extrabold text-[var(--fg-primary)]">Create Account</h1>
                <p className="text-sm text-slate-500 font-medium mt-1">Join thousands of sellers globally.</p>
              </div>

              <form onSubmit={handleStep1} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[var(--accent-indigo)] mb-1 uppercase tracking-wider">Full Name</label>
                    <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="John Doe" className="input-field" required />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[var(--accent-indigo)] mb-1 uppercase tracking-wider">Phone</label>
                    <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 00000 00000" className="input-field" required />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--accent-indigo)] mb-1 uppercase tracking-wider">Email Address</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="input-field" required />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[var(--accent-indigo)] mb-1 uppercase tracking-wider">Password</label>
                    <div className="relative">
                      <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min. 6 chars" className="input-field pr-10" required />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[var(--accent-indigo)] mb-1 uppercase tracking-wider">Confirm Password</label>
                    <input type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm" className="input-field" required />
                  </div>
                </div>
                
                <button type="submit" className="btn-primary w-full mt-4 flex items-center justify-center gap-2" disabled={loading}>
                  {loading ? <Loader2 size={18} className="animate-spin" /> : 'Continue'}
                  {!loading && <ArrowRight size={16} />}
                </button>
              </form>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-[var(--border-color)]"></div></div>
                <div className="relative flex justify-center text-xs uppercase tracking-widest"><span className="bg-white px-4 text-slate-400 font-bold">Or</span></div>
              </div>

              <button type="button" onClick={handleGoogleSignIn} disabled={loading} className="w-full py-3 rounded-lg border border-[var(--card-border)] bg-white text-[var(--fg-primary)] font-bold flex items-center justify-center gap-3 hover:bg-slate-50 transition-colors shadow-sm">
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
                <span>Continue with Google</span>
              </button>

              <p className="text-center mt-6 text-sm text-slate-500 font-medium">
                Already have an account? <Link href="/login" className="text-[var(--accent-indigo)] font-bold hover:underline">Login</Link>
              </p>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              variants={slideVariants}
              initial="hiddenRight"
              animate="visible"
              exit="exitLeft"
            >
              <div className="mb-6">
                <h2 className="text-2xl font-extrabold text-[var(--fg-primary)]">Name Your Store</h2>
                <p className="text-sm text-slate-500 font-medium mt-1">You can always change the name later.</p>
              </div>

              <form onSubmit={handleStep2} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-[var(--accent-indigo)] mb-1 uppercase tracking-wider">Store Name</label>
                  <div className="relative">
                    <Store className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="text" value={storeName} onChange={(e) => {
                      setStoreName(e.target.value);
                      if (!storeSlug || storeSlug === storeName.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')) {
                        setStoreSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, ''));
                      }
                    }} placeholder="Ex. My Awesome Store" className="input-field pl-10" required />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--accent-indigo)] mb-1 uppercase tracking-wider">Store Link</label>
                  <div className="flex rounded-lg border border-[var(--border-color)] overflow-hidden focus-within:border-[var(--accent-indigo)] transition-colors">
                    <div className="bg-slate-50 px-3 py-3 border-r border-[var(--border-color)] text-slate-500 text-sm font-medium flex items-center">
                      instant-store.in/
                    </div>
                    <input type="text" value={storeSlug} onChange={(e) => setStoreSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} className="w-full px-3 py-3 text-sm font-mono-ui outline-none" placeholder="my-store" required />
                  </div>
                  <div className="h-5 mt-1 flex items-center text-xs font-medium">
                    {checkingSlug ? (
                      <span className="text-slate-400 flex items-center gap-1"><Loader2 size={12} className="animate-spin" /> Checking availability...</span>
                    ) : storeSlug.length > 2 ? (
                      slugAvailable ? (
                        <span className="text-[var(--accent-emerald)] flex items-center gap-1"><Check size={12} /> Link is available!</span>
                      ) : (
                        <span className="text-red-500 flex items-center gap-1">Link is already taken</span>
                      )
                    ) : null}
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setStep(1)} className="px-4 py-3 border border-[var(--card-border)] rounded-lg text-slate-600 hover:bg-slate-50 font-bold transition-colors">
                    <ArrowLeft size={18} />
                  </button>
                  <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2" disabled={loading || !slugAvailable || checkingSlug}>
                    {loading ? <Loader2 size={18} className="animate-spin" /> : 'Create Store'}
                    {!loading && <ArrowRight size={16} />}
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              variants={slideVariants}
              initial="hiddenRight"
              animate="visible"
              exit="exitLeft"
            >
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-[var(--accent-emerald)]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Tag size={32} className="text-[var(--accent-emerald)]" />
                </div>
                <h2 className="text-2xl font-extrabold text-[var(--fg-primary)]">Ready for Products</h2>
                <p className="text-sm text-slate-500 font-medium mt-2">Your store is created! You can add your first product right after we finish setup in the dashboard.</p>
              </div>

              <div className="bg-slate-50 border border-slate-100 rounded-lg p-5 mb-8 text-center border-dashed">
                <div className="w-12 h-12 bg-white rounded shadow-sm border border-slate-200 flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl text-slate-300">+</span>
                </div>
                <p className="text-sm font-bold text-slate-600">Product Image Here</p>
                <div className="h-2 w-24 bg-slate-200 rounded mx-auto mt-2"></div>
                <div className="h-2 w-16 bg-slate-200 rounded mx-auto mt-2"></div>
              </div>

              <form onSubmit={handleStep3}>
                <div className="flex gap-3">
                  <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2">
                    Continue to Payment Info
                    <ArrowRight size={16} />
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              variants={slideVariants}
              initial="hiddenRight"
              animate="visible"
              exit="exitLeft"
            >
              <div className="mb-6">
                <h2 className="text-2xl font-extrabold text-[var(--fg-primary)]">Link Payments</h2>
                <p className="text-sm text-slate-500 font-medium mt-1">How do you want customers to pay and contact you?</p>
              </div>

              <form onSubmit={handleStep4} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-[var(--accent-indigo)] mb-1 uppercase tracking-wider">UPI ID (Optional)</label>
                  <div className="relative">
                    <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="text" value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="yourname@upi" className="input-field pl-10 font-mono-ui" />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Receive zero-fee direct payments.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--accent-indigo)] mb-1 uppercase tracking-wider">WhatsApp Number (Optional)</label>
                  <div className="relative">
                    <MessageCircle className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="+91 00000 00000" className="input-field pl-10" />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Let customers chat with you before buying.</p>
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setStep(3)} className="px-4 py-3 border border-[var(--card-border)] rounded-lg text-slate-600 hover:bg-slate-50 font-bold transition-colors">
                    <ArrowLeft size={18} />
                  </button>
                  <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2" disabled={loading}>
                    {loading ? <Loader2 size={18} className="animate-spin" /> : 'Finish Setup'}
                    {!loading && <Check size={16} />}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
