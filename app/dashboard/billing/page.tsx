'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import {
  Crown, Check, ArrowRight, Sparkles, Zap, Shield,
  TrendingUp, X, Loader2, CreditCard
} from 'lucide-react';
import { db } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { toast } from 'react-hot-toast';
import Script from 'next/script';
import { validateCoupon, CouponData } from '@/lib/admin-operations';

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
  const activatePlan = async (plan: string) => {
    if (!user) return;
    const userRef = doc(db, 'users', user.uid);
    await updateDoc(userRef, { plan });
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
        image: '/logo.png',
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
            await activatePlan(selectedPlan);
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Billing</h1>
            <p className="text-zinc-400 text-sm mt-1">Manage your subscription and plan</p>
          </div>
          
          {/* Term Selector */}
          <div className="flex items-center gap-2 bg-zinc-900 p-1 rounded-xl border border-white/5 overflow-x-auto no-scrollbar">
            {terms.map((term) => (
              <button
                key={term.value}
                onClick={() => setSelectedTerm(term)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedTerm.value === term.value 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' 
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {term.label}
                {term.discount > 0 && (
                  <span className="ml-1 text-[10px] text-indigo-200">-{term.discount}%</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Current Plan Card */}
        <div className="glass-card p-6 mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${getPlanColor()}`}>
                {getPlanIcon()}
              </div>
              <div>
                <h3 className="text-lg font-bold">{getPlanName()}</h3>
                <p className="text-sm text-zinc-400">{getPlanDesc()}</p>
              </div>
            </div>
            {currentPlan !== 'none' ? (
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 border border-green-500/20">
                <Shield size={14} className="text-green-400" />
                <span className="text-sm text-green-400 font-medium">Active</span>
              </div>
            ) : (
              <span className="px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20 text-sm text-red-400">
                Inactive
              </span>
            )}
          </div>
        </div>

        {/* Plans */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Basic */}
          <div className={`pricing-card ${currentPlan === 'basic' ? 'border-white/30 bg-white/5' : ''}`}>
            {currentPlan === 'basic' && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="px-4 py-1.5 rounded-full bg-white/20 border border-white/30 text-xs font-semibold text-white">
                  Current Plan
                </span>
              </div>
            )}
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-1 flex items-center gap-2">
                <Zap size={18} className="text-white" />
                Basic
              </h3>
              <p className="text-sm text-zinc-400">Perfect for getting started</p>
            </div>
            <div className="mb-8">
              <span className="text-4xl font-bold">₹{calculatePrice('basic', selectedTerm)}</span>
              <span className="text-zinc-400 ml-2 text-sm">/ {selectedTerm.label}</span>
              {selectedTerm.discount > 0 && (
                <p className="text-xs text-indigo-400 mt-1 font-medium">Save ₹{Math.round(planPrices.basic * selectedTerm.value * (selectedTerm.discount / 100))} with {selectedTerm.discount}% discount</p>
              )}
            </div>
            <ul className="space-y-3 mb-8">
              {basicFeatures.map((f, i) => (
                <li key={i} className="flex items-center gap-3 text-sm text-zinc-300">
                  <Check size={16} className="text-white shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            {currentPlan === 'basic' ? (
              <div className="py-3 text-center text-sm text-zinc-500 border border-white/10 rounded-xl">
                Your current plan
              </div>
            ) : (
              <button id="upgrade-basic-btn" onClick={() => handleUpgradeClick('basic')} className="btn-secondary w-full">
                Upgrade to Basic <ArrowRight size={16} />
              </button>
            )}
          </div>

          {/* Growth */}
          <div className={`pricing-card ${currentPlan === 'growth' ? 'popular border-emerald-500/30' : 'popular'}`}>
            {currentPlan === 'growth' && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="px-4 py-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-xs font-semibold text-black">
                  Current Plan
                </span>
              </div>
            )}
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-1 flex items-center gap-2">
                <TrendingUp size={18} className="text-emerald-400" />
                Growth
              </h3>
              <p className="text-sm text-zinc-400">For growing sellers</p>
            </div>
            <div className="mb-8">
              <span className="text-4xl font-bold">₹{calculatePrice('growth', selectedTerm)}</span>
              <span className="text-zinc-400 ml-2 text-sm">/ {selectedTerm.label}</span>
              {selectedTerm.discount > 0 && (
                <p className="text-xs text-emerald-400 mt-1 font-medium">Save ₹{Math.round(planPrices.growth * selectedTerm.value * (selectedTerm.discount / 100))} with {selectedTerm.discount}% discount</p>
              )}
            </div>
            <ul className="space-y-3 mb-8">
              {growthFeatures.map((f, i) => (
                <li key={i} className="flex items-center gap-3 text-sm text-zinc-300">
                  <Check size={16} className="text-emerald-400 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            {currentPlan === 'growth' ? (
              <div className="py-3 text-center text-sm text-emerald-400/70 border border-emerald-500/20 rounded-xl bg-emerald-500/5">
                ✨ You&apos;re on Growth!
              </div>
            ) : (
              <button id="upgrade-growth-btn" onClick={() => handleUpgradeClick('growth')} className="btn-primary w-full">
                Upgrade to Growth <ArrowRight size={16} />
              </button>
            )}
          </div>

          {/* Pro */}
          <div className={`pricing-card ${currentPlan === 'pro' ? 'border-amber-500/30 bg-amber-500/5' : ''}`}>
            {currentPlan === 'pro' && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 text-xs font-semibold text-black">
                  Current Plan
                </span>
              </div>
            )}
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-1 flex items-center gap-2">
                <Crown size={18} className="text-amber-400" />
                Pro
              </h3>
              <p className="text-sm text-zinc-400">For serious sellers</p>
            </div>
            <div className="mb-8">
              <span className="text-4xl font-bold">₹{calculatePrice('pro', selectedTerm)}</span>
              <span className="text-zinc-400 ml-2 text-sm">/ {selectedTerm.label}</span>
              {selectedTerm.discount > 0 && (
                <p className="text-xs text-amber-400 mt-1 font-medium">Save ₹{Math.round(planPrices.pro * selectedTerm.value * (selectedTerm.discount / 100))} with {selectedTerm.discount}% discount</p>
              )}
            </div>
            <ul className="space-y-3 mb-8">
              {proFeatures.map((f, i) => (
                <li key={i} className="flex items-center gap-3 text-sm text-zinc-300">
                  <Check size={16} className="text-amber-400 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            {currentPlan === 'pro' ? (
              <div className="py-3 text-center text-sm text-amber-400/70 border border-amber-500/20 rounded-xl bg-amber-500/5">
                👑 You&apos;re on Pro!
              </div>
            ) : (
              <button id="upgrade-pro-btn" onClick={() => handleUpgradeClick('pro')} className="btn-secondary w-full">
                <Sparkles size={16} /> Upgrade to Pro <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Razorpay Confirm Modal */}
        {showConfirmModal && selectedPlan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              {/* Header */}
              <div className="flex items-center justify-between p-5 border-b border-white/10">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <CreditCard size={20} className="text-indigo-400" />
                  Confirm Upgrade
                </h3>
                <button
                  onClick={() => { setShowConfirmModal(false); setIsProcessing(false); }}
                  className="p-2 rounded-xl hover:bg-white/5 transition-colors text-zinc-400 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 space-y-5">
                {/* Plan summary */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-400">Plan</span>
                    <span className="font-semibold capitalize">{selectedPlan}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-400">Duration</span>
                    <span className="text-zinc-300">{selectedTerm.label}</span>
                  </div>
                  {appliedCoupon && (
                    <div className="flex justify-between text-sm text-indigo-400">
                      <span>Coupon ({appliedCoupon.code})</span>
                      <span>-{appliedCoupon.discountType === 'percentage' ? `${appliedCoupon.discountValue}%` : `₹${appliedCoupon.discountValue}`}</span>
                    </div>
                  )}

                  {/* Coupon Input inside Modal */}
                  {!appliedCoupon && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={e => setCouponCode(e.target.value.toUpperCase())}
                        placeholder="Coupon Code"
                        className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs outline-none focus:border-indigo-500/50"
                      />
                      <button
                        onClick={handleApplyCoupon}
                        disabled={isValidatingCoupon}
                        className="px-3 py-2 bg-indigo-600 rounded-lg text-xs font-bold disabled:opacity-50"
                      >
                        {isValidatingCoupon ? <Loader2 size={12} className="animate-spin" /> : 'Apply'}
                      </button>
                    </div>
                  )}

                  <div className="border-t border-white/10 pt-2 flex justify-between">
                    <span className="text-zinc-400 text-sm">Total</span>
                    <span className="text-xl font-bold">₹{calculatePrice(selectedPlan, selectedTerm, appliedCoupon)}</span>
                  </div>
                </div>

                <p className="text-xs text-zinc-500 text-center leading-relaxed">
                  Your store link will be generated <strong className="text-zinc-300">only after</strong> successful payment via Razorpay.
                </p>

                <button
                  id="pay-now-btn"
                  onClick={handleRazorpayPayment}
                  disabled={isProcessing}
                  className="btn-primary w-full !py-4 flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <><Loader2 size={18} className="animate-spin" /> Opening payment...</>
                  ) : (
                    <><CreditCard size={18} /> Pay ₹{calculatePrice(selectedPlan, selectedTerm, appliedCoupon)} with Razorpay</>
                  )}
                </button>

                <p className="text-xs text-center text-zinc-600">
                  Secured by Razorpay · UPI, Cards, Net Banking accepted
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
