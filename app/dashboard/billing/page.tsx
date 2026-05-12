'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import {
  Crown, Check, ArrowRight, Sparkles, Zap, Shield,
  TrendingUp, X, Loader2, CreditCard, Tag
} from 'lucide-react';
import { db } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { toast } from 'react-hot-toast';
import Script from 'next/script';
import { validateCoupon, CouponData, addPlatformPayment } from '@/lib/admin-operations';

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Razorpay: any;
  }
}

const basicFeatures = [
  'Store website link',
  'Up to 20 products catalog',
  'WhatsApp orders',
  'Custom colors & branding',
];

const growthFeatures = [
  'Everything in Basic',
  'Up to 50 products catalog',
  'Priority support',
];

const proFeatures = [
  'Everything in Growth',
  'Up to 100 products catalog',
  'Online UPI payments',
  'Order tracking system',
];

const planPrices: Record<string, number> = {
  basic: 499,
  growth: 1499,
  pro: 3499,
};

const terms = [
  { label: '1 Month', value: 1, discount: 0 },
  { label: '6 Months', value: 6, discount: 10 },
  { label: '1 Year', value: 12, discount: 20 },
  { label: '2 Years', value: 24, discount: 30 },
  { label: '3 Years', value: 36, discount: 40 },
  { label: '5 Years', value: 60, discount: 50 },
  { label: '10 Years', value: 120, discount: 60 },
];

export default function BillingPage() {
  const { user, userData } = useAuth();

  const currentPlan = userData?.plan || 'none';

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [selectedTerm, setSelectedTerm] = useState(terms[0]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<CouponData | null>(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
  const [autoRenew, setAutoRenew] = useState(false);

  const calculatePrice = (plan: string, term: typeof terms[0], coupon: CouponData | null = null) => {
    const base = planPrices[plan];
    const total = base * term.value;
    const termDiscounted = total * (1 - term.discount / 100);
    
    let final = termDiscounted;
    if (coupon) {
      if (coupon.discountType === 'percentage') {
        final = final * (1 - coupon.discountValue / 100);
      } else {
        final = Math.max(0, final - coupon.discountValue);
      }
    }
    
    return Math.round(final);
  };

  const handleApplyCoupon = async () => {
    if (!couponCode) return;
    setIsValidatingCoupon(true);
    try {
      const coupon = await validateCoupon(couponCode);
      if (coupon) {
        setAppliedCoupon(coupon);
        toast.success(`Coupon "${coupon.code}" applied!`);
      } else {
        toast.error('Invalid coupon code');
      }
    } catch {
      toast.error('Error validating coupon');
    }
    setIsValidatingCoupon(false);
  };

  const handleUpgradeClick = (plan: string) => {
    setSelectedPlan(plan);
    setShowConfirmModal(true);
  };

  /** Activate plan in Firestore after Razorpay payment success */
  const activatePlan = async (plan: string, amount: number) => {
    if (!user) return;
    const userRef = doc(db, 'users', user.uid);
    const expiresAt = new Date();
    expiresAt.setMonth(expiresAt.getMonth() + selectedTerm.value);
    
    await updateDoc(userRef, { 
      plan,
      planExpiresAt: expiresAt.toISOString(),
      autoRenew
    });

    await addPlatformPayment({
      userId: user.uid,
      userEmail: user.email,
      plan,
      amount,
      termMonths: selectedTerm.value,
      autoRenew
    });
  };

  const handleRazorpayPayment = async () => {
    if (!user || !selectedPlan) return;
    setIsProcessing(true);

    try {
      // 1. Create order on server
      const res = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          plan: selectedPlan,
          amount: calculatePrice(selectedPlan, selectedTerm, appliedCoupon)
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.details || data.error || 'Failed to create order');
      }
      
      const { orderId, amount, currency } = data;

      // 2. Open Razorpay checkout
      if (typeof window.Razorpay === 'undefined') {
        throw new Error('Razorpay SDK failed to load. Please check your internet connection.');
      }

      const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim();
      if (!razorpayKey) {
        throw new Error('Razorpay Key ID is missing in your environment configuration.');
      }

      const options = {
        key: razorpayKey,
        amount,
        currency,
        name: 'Instant Store',
        description: `${selectedPlan.charAt(0).toUpperCase() + selectedPlan.slice(1)} Plan — ${selectedTerm.label}`,
        image: '/instantstore logo.png',
        order_id: orderId,
        prefill: {
          name: user.displayName || '',
          email: user.email || '',
        },
        theme: {
          color: '#6366f1',
        },
        handler: async (response: any) => {
          // 3. Payment succeeded — activate plan & generate store link
          console.log('Razorpay payment successful:', response);
          try {
            await activatePlan(selectedPlan, calculatePrice(selectedPlan, selectedTerm, appliedCoupon));
            toast.success(`🎉 Payment successful! ${selectedPlan.toUpperCase()} plan activated.`);
            setShowConfirmModal(false);
            setTimeout(() => window.location.reload(), 1500);
          } catch (err: any) {
            console.error('Plan activation error:', err);
            toast.error('Payment succeeded but plan activation failed. Please contact support.');
          }
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);

      rzp.on('payment.failed', (response: any) => {
        console.error('Razorpay payment failed:', response.error);
        toast.error(`Payment failed: ${response.error.description || 'Please try again.'}`);
        setIsProcessing(false);
      });

      rzp.open();
    } catch (err: any) {
      console.error('Razorpay handling error:', err);
      toast.error(err.message || 'Something went wrong. Please try again.');
      setIsProcessing(false);
    }
  };

  /* ── Plan display helpers ── */
  const getPlanIcon = () => {
    switch (currentPlan) {
      case 'pro': return <Crown size={24} className="text-amber-400" />;
      case 'growth': return <TrendingUp size={24} className="text-emerald-400" />;
      case 'basic': return <Zap size={24} className="text-white" />;
      default: return <Zap size={24} className="text-zinc-400" />;
    }
  };

  const getPlanName = () => {
    switch (currentPlan) {
      case 'pro': return 'Pro Plan';
      case 'growth': return 'Growth Plan';
      case 'basic': return 'Basic Plan';
      default: return 'No Active Plan';
    }
  };

  const getPlanDesc = () => {
    switch (currentPlan) {
      case 'pro': return '₹3499/month • Up to 100 products & UPI';
      case 'growth': return '₹1499/month • Up to 50 products';
      case 'basic': return '₹499/month • Up to 20 products';
      default: return 'Select a plan and term to activate your store.';
    }
  };

  const getPlanColor = () => {
    switch (currentPlan) {
      case 'pro': return 'bg-gradient-to-br from-amber-500/20 to-yellow-500/20';
      case 'growth': return 'bg-gradient-to-br from-emerald-500/20 to-teal-500/20';
      case 'basic': return 'bg-gradient-to-br from-white/20 to-zinc-500/20';
      default: return 'bg-zinc-800';
    }
  };

  return (
    <>
      {/* Load Razorpay checkout.js */}
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      <div>
        <div className="flex flex-col gap-6 mb-10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Billing</h1>
            <p className="text-[#a8908a] text-[10px] md:text-sm font-medium mt-1 uppercase tracking-widest">Subscription & Credits</p>
          </div>
          
          {/* Term Selector - Wrapped on mobile for easy selection */}
          <div className="w-full flex flex-wrap items-center justify-center gap-2 bg-white/5 p-2 rounded-2xl border border-white/5">
            {terms.map((term) => (
              <button
                key={term.value}
                onClick={() => setSelectedTerm(term)}
                className={`px-4 py-3 rounded-xl text-[10px] font-black transition-all flex items-center gap-2 flex-1 sm:flex-none min-w-[100px] justify-center ${
                  selectedTerm.value === term.value 
                    ? 'bg-[#dc143c] text-white shadow-lg shadow-crimson-900/20' 
                    : 'text-[#a8908a] hover:text-white hover:bg-white/5'
                }`}
              >
                <span>{term.label}</span>
                {term.discount > 0 && (
                  <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded-md ${
                    selectedTerm.value === term.value ? 'bg-white/20 text-white' : 'bg-[#dc143c]/20 text-[#dc143c]'
                  }`}>
                    -{term.discount}%
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Current Plan Card */}
        <div className="glass-card !p-4 md:!p-6 mb-10 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#dc143c]/5 blur-3xl -mr-16 -mt-16 group-hover:bg-[#dc143c]/10 transition-colors" />
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 relative z-10">
            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 w-full sm:w-auto">
              <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shadow-2xl shrink-0 ${getPlanColor()}`}>
                {getPlanIcon()}
              </div>
              <div className="flex flex-col items-center sm:items-start text-center sm:text-left min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1.5 w-full">
                  <h3 className="text-lg md:text-xl font-black tracking-tight truncate">{getPlanName()}</h3>
                  {currentPlan !== 'none' && (
                    <span className="px-2 py-0.5 rounded-md bg-green-500/10 border border-green-500/20 text-[8px] text-green-400 font-bold uppercase tracking-wider shrink-0">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-[10px] md:text-xs text-[#a8908a] font-medium leading-tight">{getPlanDesc()}</p>
              </div>
            </div>
            {currentPlan === 'none' && (
              <div className="px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                <span className="text-[10px] text-amber-500 font-bold uppercase tracking-widest">Setup Required</span>
              </div>
            )}
          </div>
        </div>

        {/* Plans */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Basic */}
          <div className={`pricing-card group ${currentPlan === 'basic' ? 'border-white/30 bg-white/5' : 'hover:border-white/20'}`}>
            {currentPlan === 'basic' && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
                <span className="px-4 py-1.5 rounded-full bg-white text-[10px] font-black text-black uppercase tracking-widest shadow-xl">
                  Current
                </span>
              </div>
            )}
            <div className="mb-8">
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Zap size={20} className="text-white" />
              </div>
              <h3 className="text-2xl font-black mb-1 tracking-tight">Basic</h3>
              <p className="text-sm text-zinc-500 font-medium">Perfect for starters</p>
            </div>
            <div className="mb-8">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black">₹{calculatePrice('basic', selectedTerm)}</span>
                <span className="text-zinc-500 font-bold text-xs uppercase tracking-widest">/ {selectedTerm.label}</span>
              </div>
              {selectedTerm.discount > 0 && (
                <div className="mt-2 inline-flex items-center gap-2 px-2 py-1 rounded-md bg-indigo-500/10 border border-indigo-500/20">
                  <TrendingUp size={12} className="text-indigo-400" />
                  <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-tighter">Save {selectedTerm.discount}%</span>
                </div>
              )}
            </div>
            <ul className="space-y-4 mb-10">
              {basicFeatures.map((f, i) => (
                <li key={i} className="flex items-center gap-3 text-sm text-zinc-400 font-medium">
                  <div className="w-5 h-5 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                    <Check size={12} className="text-white" />
                  </div>
                  {f}
                </li>
              ))}
            </ul>
            {currentPlan === 'basic' ? (
              <div className="py-4 text-center text-xs font-black uppercase tracking-widest text-zinc-500 border border-white/10 rounded-2xl bg-white/5">
                Current Plan
              </div>
            ) : (
              <button id="upgrade-basic-btn" onClick={() => handleUpgradeClick('basic')} className="btn-secondary w-full !rounded-2xl !py-4 font-black uppercase tracking-widest text-xs">
                Upgrade Now <ArrowRight size={14} />
              </button>
            )}
          </div>

          {/* Growth */}
          <div className={`pricing-card group ${currentPlan === 'growth' ? 'border-emerald-500/40 bg-emerald-500/5' : 'popular hover:border-emerald-500/30'}`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-3xl -mr-16 -mt-16 rounded-full" />
            {currentPlan === 'growth' && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
                <span className="px-4 py-1.5 rounded-full bg-emerald-500 text-[10px] font-black text-black uppercase tracking-widest shadow-xl">
                  Current
                </span>
              </div>
            )}
            <div className="mb-8 relative z-10">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <TrendingUp size={20} className="text-emerald-400" />
              </div>
              <h3 className="text-2xl font-black mb-1 tracking-tight">Growth</h3>
              <p className="text-sm text-zinc-500 font-medium">For growing sellers</p>
            </div>
            <div className="mb-8 relative z-10">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black text-emerald-400">₹{calculatePrice('growth', selectedTerm)}</span>
                <span className="text-zinc-500 font-bold text-xs uppercase tracking-widest">/ {selectedTerm.label}</span>
              </div>
              {selectedTerm.discount > 0 && (
                <div className="mt-2 inline-flex items-center gap-2 px-2 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20">
                  <TrendingUp size={12} className="text-emerald-400" />
                  <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-tighter">Save {selectedTerm.discount}%</span>
                </div>
              )}
            </div>
            <ul className="space-y-4 mb-10 relative z-10">
              {growthFeatures.map((f, i) => (
                <li key={i} className="flex items-center gap-3 text-sm text-zinc-300 font-medium">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0">
                    <Check size={12} className="text-emerald-400" />
                  </div>
                  {f}
                </li>
              ))}
            </ul>
            {currentPlan === 'growth' ? (
              <div className="py-4 text-center text-xs font-black uppercase tracking-widest text-emerald-400 border border-emerald-500/20 rounded-2xl bg-emerald-500/10 relative z-10">
                ✨ Current Plan
              </div>
            ) : (
              <button id="upgrade-growth-btn" onClick={() => handleUpgradeClick('growth')} className="btn-primary w-full !rounded-2xl !py-4 font-black uppercase tracking-widest text-xs relative z-10 shadow-lg shadow-emerald-500/20">
                Upgrade Now <ArrowRight size={14} />
              </button>
            )}
          </div>

          {/* Pro */}
          <div className={`pricing-card group ${currentPlan === 'pro' ? 'border-amber-500/40 bg-amber-500/5' : 'hover:border-amber-500/30'}`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-3xl -mr-16 -mt-16 rounded-full" />
            {currentPlan === 'pro' && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
                <span className="px-4 py-1.5 rounded-full bg-amber-500 text-[10px] font-black text-black uppercase tracking-widest shadow-xl">
                  Current
                </span>
              </div>
            )}
            <div className="mb-8 relative z-10">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Crown size={20} className="text-amber-400" />
              </div>
              <h3 className="text-2xl font-black mb-1 tracking-tight">Pro</h3>
              <p className="text-sm text-zinc-500 font-medium">For serious brands</p>
            </div>
            <div className="mb-8 relative z-10">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black text-amber-400">₹{calculatePrice('pro', selectedTerm)}</span>
                <span className="text-zinc-500 font-bold text-xs uppercase tracking-widest">/ {selectedTerm.label}</span>
              </div>
              {selectedTerm.discount > 0 && (
                <div className="mt-2 inline-flex items-center gap-2 px-2 py-1 rounded-md bg-amber-500/10 border border-amber-500/20">
                  <TrendingUp size={12} className="text-amber-400" />
                  <span className="text-[10px] text-amber-400 font-bold uppercase tracking-tighter">Save {selectedTerm.discount}%</span>
                </div>
              )}
            </div>
            <ul className="space-y-4 mb-10 relative z-10">
              {proFeatures.map((f, i) => (
                <li key={i} className="flex items-center gap-3 text-sm text-zinc-300 font-medium">
                  <div className="w-5 h-5 rounded-full bg-amber-500/10 flex items-center justify-center shrink-0">
                    <Check size={12} className="text-amber-400" />
                  </div>
                  {f}
                </li>
              ))}
            </ul>
            {currentPlan === 'pro' ? (
              <div className="py-4 text-center text-xs font-black uppercase tracking-widest text-amber-400 border border-amber-500/20 rounded-2xl bg-amber-500/10 relative z-10">
                👑 Current Plan
              </div>
            ) : (
              <button id="upgrade-pro-btn" onClick={() => handleUpgradeClick('pro')} className="btn-secondary w-full !rounded-2xl !py-4 font-black uppercase tracking-widest text-xs relative z-10 hover:bg-amber-500/10 hover:text-amber-400 hover:border-amber-500/30">
                <Sparkles size={14} /> Upgrade Now <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Razorpay Confirm Modal */}
        {showConfirmModal && selectedPlan && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-zinc-950 border-t sm:border border-white/10 rounded-t-[32px] sm:rounded-[32px] w-full max-w-md max-h-[90vh] overflow-y-auto no-scrollbar animate-in slide-in-from-bottom duration-500 sm:duration-300 shadow-2xl relative">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-white/10 rounded-full mt-3 sm:hidden" />
              
              {/* Header */}
              <div className="flex items-center justify-between p-6 sm:p-8 border-b border-white/5 pt-10 sm:pt-8">
                <div>
                  <h3 className="text-2xl font-black tracking-tight flex items-center gap-3">
                    <CreditCard size={24} className="text-indigo-500" />
                    Checkout
                  </h3>
                  <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest mt-1">Review your subscription</p>
                </div>
                <button
                  onClick={() => { setShowConfirmModal(false); setIsProcessing(false); }}
                  className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors text-zinc-400 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 sm:p-8 space-y-8">
                {/* Plan summary */}
                <div className="bg-white/[0.03] border border-white/5 rounded-[24px] p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Plan</span>
                    <span className="font-black capitalize bg-white/5 px-3 py-1 rounded-lg">{selectedPlan}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Duration</span>
                    <span className="text-zinc-200 font-bold">{selectedTerm.label}</span>
                  </div>
                  
                  {appliedCoupon ? (
                    <div className="flex justify-between items-center py-3 border-y border-white/5">
                      <div className="flex items-center gap-2 text-indigo-400">
                        <Tag size={14} />
                        <span className="text-xs font-black uppercase tracking-widest">{appliedCoupon.code}</span>
                      </div>
                      <span className="text-sm font-black text-indigo-400">
                        -{appliedCoupon.discountType === 'percentage' ? `${appliedCoupon.discountValue}%` : `₹${appliedCoupon.discountValue}`}
                      </span>
                    </div>
                  ) : (
                    <div className="flex gap-2 pt-2">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={e => setCouponCode(e.target.value.toUpperCase())}
                        placeholder="COUPON CODE"
                        className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm font-bold uppercase tracking-widest outline-none focus:border-indigo-500/50 transition-all placeholder:text-zinc-700"
                      />
                      <button
                        onClick={handleApplyCoupon}
                        disabled={isValidatingCoupon || !couponCode}
                        className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-2xl text-xs font-black uppercase tracking-widest disabled:opacity-30 transition-all shadow-lg shadow-indigo-600/20"
                      >
                        {isValidatingCoupon ? <Loader2 size={16} className="animate-spin" /> : 'Apply'}
                      </button>
                    </div>
                  )}

                  <div className="pt-4 flex justify-between items-end border-t border-white/5 mt-4">
                    <div>
                      <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.2em] mb-1">Total Payable</p>
                      <span className="text-4xl font-black tracking-tighter">₹{calculatePrice(selectedPlan, selectedTerm, appliedCoupon)}</span>
                    </div>
                  </div>
                  <div className="pt-2 flex items-center gap-3">
                    <input 
                      type="checkbox" 
                      id="autoRenew"
                      checked={autoRenew} 
                      onChange={(e) => setAutoRenew(e.target.checked)} 
                      className="w-4 h-4 rounded border-white/10 bg-white/5 text-indigo-500 focus:ring-indigo-500 focus:ring-offset-0" 
                    />
                    <label htmlFor="autoRenew" className="text-xs text-zinc-400 font-medium cursor-pointer select-none">
                      Enable Autopay (Recurring payment optional)
                    </label>
                  </div>
                </div>

                <div className="space-y-4">
                  <button
                    id="pay-now-btn"
                    onClick={handleRazorpayPayment}
                    disabled={isProcessing}
                    className="w-full bg-white text-black hover:bg-zinc-200 disabled:bg-zinc-800 disabled:text-zinc-500 py-5 rounded-[24px] font-black uppercase tracking-[0.1em] text-sm flex items-center justify-center gap-3 transition-all shadow-xl active:scale-[0.98]"
                  >
                    {isProcessing ? (
                      <><Loader2 size={20} className="animate-spin" /> Connecting...</>
                    ) : (
                      <><CreditCard size={20} /> Secure Checkout</>
                    )}
                  </button>

                  <p className="text-[10px] text-center text-zinc-500 font-bold uppercase tracking-widest flex items-center justify-center gap-2">
                    <Shield size={12} className="text-zinc-600" />
                    Encrypted · SSL · Secure
                  </p>
                </div>
              </div>
              
              {/* Safe area padding for mobile */}
              <div className="h-8 sm:hidden" />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
