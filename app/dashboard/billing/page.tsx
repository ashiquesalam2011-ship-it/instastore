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
          color: '#4f46e5',
        },
        handler: async (response: any) => {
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

  const getPlanIcon = () => {
    switch (currentPlan) {
      case 'pro': return <Crown size={24} className="text-amber-600" />;
      case 'growth': return <TrendingUp size={24} className="text-emerald-600" />;
      case 'basic': return <Zap size={24} className="text-slate-650" />;
      default: return <Zap size={24} className="text-slate-400" />;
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
      case 'pro': return 'bg-gradient-to-br from-amber-50 to-yellow-50 border border-amber-100 shadow-sm';
      case 'growth': return 'bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 shadow-sm';
      case 'basic': return 'bg-gradient-to-br from-slate-50 to-zinc-100 border border-slate-200 shadow-sm';
      default: return 'bg-slate-50 border border-slate-100';
    }
  };

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      <div>
        <div className="flex flex-col gap-6 mb-10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight uppercase">Billing</h1>
            <p className="text-slate-500 text-sm font-bold mt-1 uppercase tracking-widest">Subscription & Credits</p>
          </div>
          
          <div className="w-full flex flex-wrap items-center justify-center gap-1.5 bg-slate-100 p-1.5 rounded-xl border border-slate-200 shadow-sm">
            {terms.map((term) => (
              <button
                key={term.value}
                onClick={() => setSelectedTerm(term)}
                className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 flex-1 sm:flex-none min-w-[100px] justify-center cursor-pointer ${
                  selectedTerm.value === term.value 
                    ? 'bg-indigo-600 text-white shadow-sm' 
                    : 'text-slate-500 hover:text-slate-800 hover:bg-white/50'
                }`}
              >
                <span>{term.label}</span>
                {term.discount > 0 && (
                  <span className={`text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded ${
                    selectedTerm.value === term.value ? 'bg-white/20 text-white' : 'bg-indigo-50 text-indigo-700'
                  }`}>
                    -{term.discount}%
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Current Plan Card */}
        <div className="glass-card !p-4 md:!p-6 mb-10 relative overflow-hidden group bg-white border border-slate-200">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-2xl -mr-16 -mt-16 group-hover:bg-indigo-500/10 transition-colors" />
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 relative z-10">
            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 w-full sm:w-auto">
              <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shrink-0 ${getPlanColor()}`}>
                {getPlanIcon()}
              </div>
              <div className="flex flex-col items-center sm:items-start text-center sm:text-left min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1.5 w-full">
                  <h3 className="text-lg md:text-xl font-extrabold text-slate-800 truncate uppercase tracking-tight">{getPlanName()}</h3>
                  {currentPlan !== 'none' && (
                    <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-100 text-[8px] text-emerald-700 font-extrabold uppercase tracking-wider shrink-0">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-[10px] md:text-xs text-slate-500 font-bold leading-tight">{getPlanDesc()}</p>
              </div>
            </div>
            {currentPlan === 'none' && (
              <div className="px-4 py-2 rounded-xl bg-amber-50 border border-amber-100 flex items-center gap-2 shrink-0">
                <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                <span className="text-[10px] text-amber-600 font-bold uppercase tracking-widest">Setup Required</span>
              </div>
            )}
          </div>
        </div>

        {/* Plans */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Basic */}
          <div className={`pricing-card group bg-white ${currentPlan === 'basic' ? 'border-indigo-650 ring-1 ring-indigo-150' : 'hover:border-slate-350 border-slate-200'}`}>
            {currentPlan === 'basic' && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
                <span className="px-4 py-1.5 rounded-full bg-slate-900 text-[8px] font-black text-white uppercase tracking-widest shadow-md">
                  Current
                </span>
              </div>
            )}
            <div className="mb-8">
              <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                <Zap size={20} className="text-slate-650" />
              </div>
              <h3 className="text-2xl font-extrabold mb-1 tracking-tight uppercase text-slate-800">Basic</h3>
              <p className="text-xs text-slate-400 font-bold">Perfect for starters</p>
            </div>
            <div className="mb-8">
              <div className="flex items-baseline gap-1 text-slate-800">
                <span className="text-4xl font-extrabold">₹{calculatePrice('basic', selectedTerm)}</span>
                <span className="text-slate-400 font-bold text-xs uppercase tracking-widest">/ {selectedTerm.label}</span>
              </div>
              {selectedTerm.discount > 0 && (
                <div className="mt-2 inline-flex items-center gap-2 px-2 py-1 rounded-md bg-indigo-50 border border-indigo-100">
                  <TrendingUp size={12} className="text-indigo-600 animate-pulse" />
                  <span className="text-[10px] text-indigo-700 font-extrabold uppercase tracking-tighter">Save {selectedTerm.discount}%</span>
                </div>
              )}
            </div>
            <ul className="space-y-4 mb-10">
              {basicFeatures.map((f, i) => (
                <li key={i} className="flex items-center gap-3 text-xs text-slate-500 font-bold">
                  <div className="w-5 h-5 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 text-slate-600">
                    <Check size={10} />
                  </div>
                  {f}
                </li>
              ))}
            </ul>
            {currentPlan === 'basic' ? (
              <div className="py-4 text-center text-xs font-black uppercase tracking-widest text-slate-400 border border-slate-200 rounded-2xl bg-slate-50">
                Current Plan
              </div>
            ) : (
              <button id="upgrade-basic-btn" onClick={() => handleUpgradeClick('basic')} className="btn-secondary w-full !rounded-xl !py-3.5 font-bold uppercase tracking-wider text-xs cursor-pointer">
                Upgrade Now <ArrowRight size={14} />
              </button>
            )}
          </div>

          {/* Growth */}
          <div className={`pricing-card group bg-white ${currentPlan === 'growth' ? 'border-indigo-650 ring-1 ring-indigo-150' : 'border-indigo-600/30'}`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-2xl -mr-16 -mt-16 rounded-full" />
            {currentPlan === 'growth' && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
                <span className="px-4 py-1.5 rounded-full bg-indigo-600 text-[8px] font-black text-white uppercase tracking-widest shadow-md">
                  Current
                </span>
              </div>
            )}
            <div className="mb-8 relative z-10">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                <TrendingUp size={20} className="text-indigo-600" />
              </div>
              <h3 className="text-2xl font-extrabold mb-1 tracking-tight uppercase text-slate-800">Growth</h3>
              <p className="text-xs text-slate-400 font-bold">For growing sellers</p>
            </div>
            <div className="mb-8 relative z-10">
              <div className="flex items-baseline gap-1 text-indigo-600">
                <span className="text-4xl font-extrabold">₹{calculatePrice('growth', selectedTerm)}</span>
                <span className="text-slate-400 font-bold text-xs uppercase tracking-widest">/ {selectedTerm.label}</span>
              </div>
              {selectedTerm.discount > 0 && (
                <div className="mt-2 inline-flex items-center gap-2 px-2 py-1 rounded-md bg-indigo-50 border border-indigo-100">
                  <TrendingUp size={12} className="text-indigo-600" />
                  <span className="text-[10px] text-indigo-700 font-extrabold uppercase tracking-tighter">Save {selectedTerm.discount}%</span>
                </div>
              )}
            </div>
            <ul className="space-y-4 mb-10 relative z-10">
              {growthFeatures.map((f, i) => (
                <li key={i} className="flex items-center gap-3 text-xs text-slate-500 font-bold">
                  <div className="w-5 h-5 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0 text-indigo-600">
                    <Check size={10} />
                  </div>
                  {f}
                </li>
              ))}
            </ul>
            {currentPlan === 'growth' ? (
              <div className="py-4 text-center text-xs font-black uppercase tracking-widest text-indigo-600 border border-indigo-100 rounded-2xl bg-indigo-50/50 relative z-10">
                ✨ Current Plan
              </div>
            ) : (
              <button id="upgrade-growth-btn" onClick={() => handleUpgradeClick('growth')} className="btn-primary w-full !rounded-xl !py-3.5 font-bold uppercase tracking-wider text-xs relative z-10 shadow-sm cursor-pointer">
                Upgrade Now <ArrowRight size={14} />
              </button>
            )}
          </div>

          {/* Pro */}
          <div className={`pricing-card group bg-white ${currentPlan === 'pro' ? 'border-amber-600 ring-1 ring-amber-150' : 'hover:border-slate-350 border-slate-200'}`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-2xl -mr-16 -mt-16 rounded-full" />
            {currentPlan === 'pro' && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
                <span className="px-4 py-1.5 rounded-full bg-amber-500 text-[8px] font-black text-white uppercase tracking-widest shadow-md">
                  Current
                </span>
              </div>
            )}
            <div className="mb-8 relative z-10">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                <Crown size={20} className="text-amber-600" />
              </div>
              <h3 className="text-2xl font-extrabold mb-1 tracking-tight uppercase text-slate-800">Pro</h3>
              <p className="text-xs text-slate-400 font-bold">For serious brands</p>
            </div>
            <div className="mb-8 relative z-10">
              <div className="flex items-baseline gap-1 text-amber-650">
                <span className="text-4xl font-extrabold">₹{calculatePrice('pro', selectedTerm)}</span>
                <span className="text-slate-400 font-bold text-xs uppercase tracking-widest">/ {selectedTerm.label}</span>
              </div>
              {selectedTerm.discount > 0 && (
                <div className="mt-2 inline-flex items-center gap-2 px-2 py-1 rounded-md bg-amber-50 border border-amber-100">
                  <TrendingUp size={12} className="text-amber-600" />
                  <span className="text-[10px] text-amber-700 font-extrabold uppercase tracking-tighter">Save {selectedTerm.discount}%</span>
                </div>
              )}
            </div>
            <ul className="space-y-4 mb-10 relative z-10">
              {proFeatures.map((f, i) => (
                <li key={i} className="flex items-center gap-3 text-xs text-slate-500 font-bold">
                  <div className="w-5 h-5 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0 text-amber-600">
                    <Check size={10} />
                  </div>
                  {f}
                </li>
              ))}
            </ul>
            {currentPlan === 'pro' ? (
              <div className="py-4 text-center text-xs font-black uppercase tracking-widest text-amber-600 border border-amber-200 rounded-2xl bg-amber-50 relative z-10">
                👑 Current Plan
              </div>
            ) : (
              <button id="upgrade-pro-btn" onClick={() => handleUpgradeClick('pro')} className="btn-secondary w-full !rounded-xl !py-3.5 font-bold uppercase tracking-wider text-xs relative z-10 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200 cursor-pointer">
                <Sparkles size={14} className="inline mr-1" /> Upgrade Now <ArrowRight size={14} className="inline" />
              </button>
            )}
          </div>
        </div>

        {/* Razorpay Confirm Modal */}
        {showConfirmModal && selectedPlan && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white border-t sm:border border-slate-200 rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto no-scrollbar animate-in slide-in-from-bottom duration-300 shadow-2xl relative">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-slate-200 rounded-full mt-3 sm:hidden" />
              
              {/* Header */}
              <div className="flex items-center justify-between p-6 sm:p-8 border-b border-slate-100 pt-10 sm:pt-8">
                <div>
                  <h3 className="text-xl font-extrabold tracking-tight flex items-center gap-3 text-slate-800">
                    <CreditCard size={20} className="text-indigo-600" />
                    Checkout
                  </h3>
                  <p className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest mt-1">Review your subscription</p>
                </div>
                <button
                  onClick={() => { setShowConfirmModal(false); setIsProcessing(false); }}
                  className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-400 hover:text-slate-650 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                {/* Plan summary */}
                <div className="bg-slate-50 border border-slate-150 rounded-2xl p-6 space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-450 font-bold uppercase tracking-wider">Plan</span>
                    <span className="font-extrabold uppercase bg-white border border-slate-200 px-3 py-1 rounded-lg text-slate-800">{selectedPlan}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-450 font-bold uppercase tracking-wider">Duration</span>
                    <span className="text-slate-800 font-extrabold">{selectedTerm.label}</span>
                  </div>
                  
                  {appliedCoupon ? (
                    <div className="flex justify-between items-center py-3 border-y border-slate-200">
                      <div className="flex items-center gap-2 text-indigo-650">
                        <Tag size={14} />
                        <span className="text-xs font-black uppercase tracking-widest">{appliedCoupon.code}</span>
                      </div>
                      <span className="text-sm font-black text-indigo-600">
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
                        className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-widest outline-none focus:border-indigo-600 transition-all placeholder:text-slate-300 text-slate-800"
                      />
                      <button
                        onClick={handleApplyCoupon}
                        disabled={isValidatingCoupon || !couponCode}
                        className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest disabled:opacity-35 transition-all cursor-pointer shadow-sm"
                      >
                        {isValidatingCoupon ? <Loader2 size={14} className="animate-spin" /> : 'Apply'}
                      </button>
                    </div>
                  )}

                  <div className="pt-4 flex justify-between items-end border-t border-slate-150 mt-4">
                    <div>
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-1">Total Payable</p>
                      <span className="text-3xl font-extrabold tracking-tighter text-slate-800">₹{calculatePrice(selectedPlan, selectedTerm, appliedCoupon)}</span>
                    </div>
                  </div>
                  <div className="pt-2 flex items-center gap-3">
                    <input 
                      type="checkbox" 
                      id="autoRenew"
                      checked={autoRenew} 
                      onChange={(e) => setAutoRenew(e.target.checked)} 
                      className="w-4 h-4 rounded border-slate-200 bg-white text-indigo-600 focus:ring-indigo-650 focus:ring-offset-0 cursor-pointer" 
                    />
                    <label htmlFor="autoRenew" className="text-xs text-slate-500 font-bold cursor-pointer select-none">
                      Enable Autopay (Recurring payment optional)
                    </label>
                  </div>
                </div>

                <div className="space-y-4">
                  <button
                    id="pay-now-btn"
                    onClick={handleRazorpayPayment}
                    disabled={isProcessing}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white disabled:bg-slate-100 disabled:text-slate-400 py-4.5 rounded-xl font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-3 transition-all shadow-sm active:scale-[0.99] cursor-pointer border border-slate-900"
                  >
                    {isProcessing ? (
                      <><Loader2 size={16} className="animate-spin" /> Connecting...</>
                    ) : (
                      <><CreditCard size={16} /> Secure Checkout</>
                    )}
                  </button>

                  <p className="text-[9px] text-center text-slate-450 font-bold uppercase tracking-widest flex items-center justify-center gap-1.5">
                    <Shield size={11} className="text-slate-400" />
                    Encrypted · SSL Secured Checkout
                  </p>
                </div>
              </div>
              <div className="h-8 sm:hidden" />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
