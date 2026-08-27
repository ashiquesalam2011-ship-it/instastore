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
  'Store subdomain (.instant-store.in)',
  'Up to 25 products catalog',
  'WhatsApp 1-click order checkout',
  'Cash on Delivery (COD) toggle support',
  'Custom brand colors & styling',
];

const growthFeatures = [
  'Everything in Basic',
  '🔥 Unlimited Products (No Product Limits)',
  'Dedicated Product Pages & Size Charts',
  'Multi-item Shopping Bag & Wishlist',
  '14-Day Free Trial included',
  'Priority WhatsApp merchant support',
];

const proFeatures = [
  'Everything in Growth',
  '⚡ Direct 1-Tap UPI & QR Payments (0% Fee)',
  'Instant settlement directly to your UPI ID',
  'Live Order Tracking & Management CRM',
  'Custom CSS Styling & Advanced Visual Themes',
  'High-converting FOMO conversion badges',
  'VIP 24/7 Priority Support',
];

const planPrices: Record<string, number> = {
  basic: 299,
  growth: 799,
  pro: 1499,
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
        image: '/logo.png',
        order_id: orderId,
        prefill: {
          name: user.displayName || '',
          email: user.email || '',
        },
        theme: {
          color: '#1E1B4B',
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

  const handleStartTrial = async (plan: string) => {
    if (!user) {
      toast.error('Please log in to start trial');
      return;
    }
    setIsProcessing(true);
    try {
      const res = await fetch('/api/create-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan,
          userId: user.uid,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.details || data.error || 'Failed to initialize trial');
      }

      if (typeof window.Razorpay === 'undefined') {
        throw new Error('Razorpay SDK failed to load. Please check your connection.');
      }

      const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim();
      if (!razorpayKey) {
        throw new Error('Razorpay Key ID is missing in configuration.');
      }

      const isSub = data.type === 'subscription';
      const options: any = {
        key: razorpayKey,
        name: 'Instant Store',
        description: `14-Day Free Trial (${plan.toUpperCase()}) — ₹2 Refundable Verification`,
        image: '/logo.png',
        prefill: {
          name: user.displayName || '',
          email: user.email || '',
        },
        theme: {
          color: '#1E1B4B',
        },
        handler: async (response: any) => {
          try {
            const userRef = doc(db, 'users', user.uid);
            const trialEnd = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
            await updateDoc(userRef, {
              plan,
              trialExpiresAt: trialEnd.toISOString(),
              subscriptionId: response.razorpay_subscription_id || data.subscriptionId || response.razorpay_payment_id,
              autoRenew: true,
            });

            await addPlatformPayment({
              userId: user.uid,
              userEmail: user.email,
              plan,
              amount: 2,
              termMonths: 1,
              autoRenew: true,
            });

            toast.success(`🎉 14-Day Free Trial activated! ₹2 auth will be refunded.`);
            setShowConfirmModal(false);
            setTimeout(() => window.location.reload(), 1500);
          } catch (err: any) {
            console.error('Trial activation error:', err);
            toast.error('Trial authorization succeeded but plan setup failed.');
          }
        },
        modal: {
          ondismiss: () => setIsProcessing(false),
        },
      };

      if (isSub) {
        options.subscription_id = data.subscriptionId;
      } else {
        options.order_id = data.orderId;
        options.amount = data.amount;
        options.currency = data.currency;
      }

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response: any) => {
        toast.error(`Trial authorization failed: ${response.error.description || 'Please try again'}`);
        setIsProcessing(false);
      });
      rzp.open();
    } catch (err: any) {
      console.error('Trial setup error:', err);
      toast.error(err.message || 'Trial setup failed');
      setIsProcessing(false);
    }
  };

  const getPlanIcon = () => {
    switch (currentPlan) {
      case 'pro': return <Crown size={24} className="text-[#D97706]" />;
      case 'growth': return <TrendingUp size={24} className="text-[var(--accent-emerald)]" />;
      case 'basic': return <Zap size={24} className="text-slate-600" />;
      default: return <Zap size={24} className="text-[var(--fg-muted)]" />;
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
      case 'pro': return '₹1,499/month • Unlimited products, Direct UPI & QR, Custom CSS & Live CRM';
      case 'growth': return '₹799/month • Unlimited products, Dedicated product pages, Cart & Wishlist';
      case 'basic': return '₹299/month • Up to 25 products & WhatsApp checkout';
      default: return 'Select a plan or enjoy your 14-day free trial.';
    }
  };

  const getPlanColor = () => {
    switch (currentPlan) {
      case 'pro': return 'bg-[var(--accent-amber-light)] border border-[#D97706]/20 shadow-sm';
      case 'growth': return 'bg-[var(--accent-emerald-light)] border border-[var(--accent-emerald)]/20 shadow-sm';
      case 'basic': return 'bg-slate-50 border border-slate-200 shadow-sm';
      default: return 'bg-[var(--bg-surface)] border border-[var(--border-color)]';
    }
  };

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      <div>
        <div className="flex flex-col gap-6 mb-10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--fg-primary)] tracking-tight uppercase">Billing</h1>
            <p className="text-[var(--fg-secondary)] text-sm font-bold mt-1 uppercase tracking-widest">Subscription & Credits</p>
          </div>
          
          <div className="w-full flex flex-wrap items-center justify-center gap-1.5 bg-[var(--bg-surface)] p-1.5 rounded-lg border border-[var(--border-color)] shadow-sm">
            {terms.map((term) => (
              <button
                key={term.value}
                onClick={() => setSelectedTerm(term)}
                className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 flex-1 sm:flex-none min-w-[100px] justify-center cursor-pointer min-h-[44px] ${
                  selectedTerm.value === term.value 
                    ? 'bg-[var(--accent-indigo)] text-white shadow-sm' 
                    : 'text-[var(--fg-muted)] hover:text-[var(--fg-primary)] hover:bg-white/50'
                }`}
              >
                <span>{term.label}</span>
                {term.discount > 0 && (
                  <span className={`text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded ${
                    selectedTerm.value === term.value ? 'bg-white/20 text-white' : 'bg-[var(--accent-indigo-light)] text-[var(--accent-indigo)]'
                  }`}>
                    -{term.discount}%
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Current Plan Card */}
        <div className="card !p-4 md:!p-6 mb-10 relative overflow-hidden group bg-white border border-[var(--border-color)]">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--accent-indigo)]/5 blur-2xl -mr-16 -mt-16 group-hover:bg-[var(--accent-indigo)]/10 transition-colors" />
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 relative z-10">
            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 w-full sm:w-auto">
              <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-lg flex items-center justify-center shrink-0 ${getPlanColor()}`}>
                {getPlanIcon()}
              </div>
              <div className="flex flex-col items-center sm:items-start text-center sm:text-left min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1.5 w-full">
                  <h3 className="text-lg md:text-xl font-extrabold text-[var(--fg-primary)] truncate uppercase tracking-tight">{getPlanName()}</h3>
                  {currentPlan !== 'none' && (
                    <span className="px-2.5 py-0.5 rounded-md bg-[var(--accent-emerald-light)] border border-[var(--accent-emerald)]/30 text-[8px] text-[var(--accent-emerald)] font-extrabold uppercase tracking-wider shrink-0">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-[10px] md:text-xs text-[var(--fg-secondary)] font-bold leading-tight">{getPlanDesc()}</p>
              </div>
            </div>
            {currentPlan === 'none' && (
              <div className="px-4 py-2 rounded-lg bg-[var(--accent-amber-light)] border border-[#D97706]/20 flex items-center gap-2 shrink-0 min-h-[44px]">
                <div className="w-1.5 h-1.5 rounded-full bg-[#D97706] animate-pulse" />
                <span className="text-[10px] text-[#D97706] font-bold uppercase tracking-widest">Setup Required</span>
              </div>
            )}
          </div>
        </div>

        {/* Plans */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Basic */}
          <div className={`pricing-card card bg-white ${currentPlan === 'basic' ? 'border-[var(--accent-indigo)] ring-1 ring-[var(--accent-indigo)]/20' : 'hover:border-[var(--accent-indigo)]/50 border-[var(--border-color)]'}`}>
            {currentPlan === 'basic' && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
                <span className="px-4 py-1.5 rounded-full bg-[var(--fg-primary)] text-[8px] font-black text-white uppercase tracking-widest shadow-md">
                  Current
                </span>
              </div>
            )}
            <div className="mb-8">
              <div className="w-10 h-10 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--fg-muted)] flex items-center justify-center mb-4 group-hover:scale-95 transition-transform">
                <Zap size={20} className="text-[var(--fg-secondary)]" />
              </div>
              <h3 className="text-2xl font-extrabold mb-1 tracking-tight uppercase text-[var(--fg-primary)]">Basic</h3>
              <p className="text-xs text-[var(--fg-muted)] font-bold">Perfect for starters</p>
            </div>
            <div className="mb-8">
              <div className="flex items-baseline gap-1 text-[var(--fg-primary)]">
                <span className="text-4xl font-extrabold font-mono-ui">₹{calculatePrice('basic', selectedTerm)}</span>
                <span className="text-[var(--fg-muted)] font-bold text-xs uppercase tracking-widest">/ {selectedTerm.label}</span>
              </div>
              {selectedTerm.discount > 0 && (
                <div className="mt-2 inline-flex items-center gap-2 px-2 py-1 rounded-md bg-[var(--accent-indigo-light)] border border-[var(--accent-indigo)]/20">
                  <TrendingUp size={12} className="text-[var(--accent-indigo)] animate-pulse" />
                  <span className="text-[10px] text-[var(--accent-indigo)] font-extrabold uppercase tracking-tighter">Save {selectedTerm.discount}%</span>
                </div>
              )}
            </div>
            <ul className="space-y-4 mb-10">
              {basicFeatures.map((f, i) => (
                <li key={i} className="flex items-center gap-3 text-xs text-[var(--fg-secondary)] font-bold">
                  <div className="w-5 h-5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-color)] flex items-center justify-center shrink-0 text-[var(--fg-secondary)]">
                    <Check size={10} />
                  </div>
                  {f}
                </li>
              ))}
            </ul>
            {currentPlan === 'basic' ? (
              <div className="py-4 text-center text-xs font-black uppercase tracking-widest text-[var(--fg-muted)] border border-[var(--border-color)] rounded-lg bg-[var(--bg-surface)]">
                Current Plan
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                <button
                  onClick={() => handleStartTrial('basic')}
                  disabled={isProcessing}
                  className="btn-primary w-full flex items-center justify-center font-bold uppercase tracking-wider text-xs cursor-pointer min-h-[44px] shadow-sm"
                >
                  ✨ Start 14-Day Free Trial (₹2 Auth)
                </button>
                <button
                  onClick={() => handleUpgradeClick('basic')}
                  className="btn-secondary w-full flex items-center justify-center font-bold uppercase tracking-wider text-[11px] cursor-pointer min-h-[38px]"
                >
                  Prepay Term & Save →
                </button>
              </div>
            )}
          </div>

          {/* Growth */}
          <div className={`pricing-card card bg-white ${currentPlan === 'growth' ? 'border-[var(--accent-indigo)] ring-1 ring-[var(--accent-indigo)]/30' : 'border-[var(--accent-indigo)]/30'}`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--accent-indigo)]/5 blur-2xl -mr-16 -mt-16 rounded-full" />
            {currentPlan === 'growth' && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
                <span className="px-4 py-1.5 rounded-full bg-[var(--accent-indigo)] text-[8px] font-black text-white uppercase tracking-widest shadow-md">
                  Current
                </span>
              </div>
            )}
            <div className="mb-8 relative z-10">
              <div className="w-10 h-10 rounded-lg bg-[var(--accent-indigo-light)] border border-[var(--accent-indigo)]/20 flex items-center justify-center mb-4 group-hover:scale-95 transition-transform">
                <TrendingUp size={20} className="text-[var(--accent-indigo)]" />
              </div>
              <h3 className="text-2xl font-extrabold mb-1 tracking-tight uppercase text-[var(--fg-primary)]">Growth</h3>
              <p className="text-xs text-[var(--fg-muted)] font-bold">For growing sellers</p>
            </div>
            <div className="mb-8 relative z-10">
              <div className="flex items-baseline gap-1 text-[var(--accent-indigo)]">
                <span className="text-4xl font-extrabold font-mono-ui">₹{calculatePrice('growth', selectedTerm)}</span>
                <span className="text-[var(--fg-muted)] font-bold text-xs uppercase tracking-widest">/ {selectedTerm.label}</span>
              </div>
              {selectedTerm.discount > 0 && (
                <div className="mt-2 inline-flex items-center gap-2 px-2 py-1 rounded-md bg-[var(--accent-indigo-light)] border border-[var(--accent-indigo)]/20">
                  <TrendingUp size={12} className="text-[var(--accent-indigo)]" />
                  <span className="text-[10px] text-[var(--accent-indigo)] font-extrabold uppercase tracking-tighter">Save {selectedTerm.discount}%</span>
                </div>
              )}
            </div>
            <ul className="space-y-4 mb-10 relative z-10">
              {growthFeatures.map((f, i) => (
                <li key={i} className="flex items-center gap-3 text-xs text-[var(--fg-secondary)] font-bold">
                  <div className="w-5 h-5 rounded-full bg-[var(--accent-indigo-light)] border border-[var(--accent-indigo)]/20 flex items-center justify-center shrink-0 text-[var(--accent-indigo)]">
                    <Check size={10} />
                  </div>
                  {f}
                </li>
              ))}
            </ul>
            {currentPlan === 'growth' ? (
              <div className="py-4 text-center text-xs font-black uppercase tracking-widest text-[var(--accent-indigo)] border border-[var(--accent-indigo)]/20 rounded-lg bg-[var(--accent-indigo-light)] relative z-10">
                ✨ Current Plan
              </div>
            ) : (
              <div className="flex flex-col gap-2.5 relative z-10">
                <button
                  onClick={() => handleStartTrial('growth')}
                  disabled={isProcessing}
                  className="btn-primary w-full flex items-center justify-center font-bold uppercase tracking-wider text-xs shadow-md cursor-pointer min-h-[44px]"
                >
                  ✨ Start 14-Day Free Trial (₹2 Auth)
                </button>
                <button
                  onClick={() => handleUpgradeClick('growth')}
                  className="btn-secondary w-full flex items-center justify-center font-bold uppercase tracking-wider text-[11px] cursor-pointer min-h-[38px]"
                >
                  Prepay Term & Save →
                </button>
              </div>
            )}
          </div>

          {/* Pro */}
          <div className={`pricing-card popular card bg-white ${currentPlan === 'pro' ? 'border-[#D97706] ring-1 ring-[#D97706]/30' : 'hover:border-[var(--accent-indigo)]/50 border-[var(--border-color)]'}`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#D97706]/5 blur-2xl -mr-16 -mt-16 rounded-full" />
            {currentPlan === 'pro' && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
                <span className="px-4 py-1.5 rounded-full bg-[#D97706] text-[8px] font-black text-white uppercase tracking-widest shadow-md">
                  Current
                </span>
              </div>
            )}
            <div className="mb-8 relative z-10">
              <div className="w-10 h-10 rounded-lg bg-[var(--accent-amber-light)] border border-[#D97706]/20 flex items-center justify-center mb-4 group-hover:scale-95 transition-transform">
                <Crown size={20} className="text-[#D97706]" />
              </div>
              <h3 className="text-2xl font-extrabold mb-1 tracking-tight uppercase text-[var(--fg-primary)]">Pro</h3>
              <p className="text-xs text-[var(--fg-muted)] font-bold">For serious brands</p>
            </div>
            <div className="mb-8 relative z-10">
              <div className="flex items-baseline gap-1 text-[#D97706]">
                <span className="text-4xl font-extrabold font-mono-ui">₹{calculatePrice('pro', selectedTerm)}</span>
                <span className="text-[var(--fg-muted)] font-bold text-xs uppercase tracking-widest">/ {selectedTerm.label}</span>
              </div>
              {selectedTerm.discount > 0 && (
                <div className="mt-2 inline-flex items-center gap-2 px-2 py-1 rounded-md bg-[var(--accent-amber-light)] border border-[#D97706]/20">
                  <TrendingUp size={12} className="text-[#D97706]" />
                  <span className="text-[10px] text-[#D97706] font-extrabold uppercase tracking-tighter">Save {selectedTerm.discount}%</span>
                </div>
              )}
            </div>
            <ul className="space-y-4 mb-10 relative z-10">
              {proFeatures.map((f, i) => (
                <li key={i} className="flex items-center gap-3 text-xs text-[var(--fg-secondary)] font-bold">
                  <div className="w-5 h-5 rounded-full bg-[var(--accent-amber-light)] border border-[#D97706]/20 flex items-center justify-center shrink-0 text-[#D97706]">
                    <Check size={10} />
                  </div>
                  {f}
                </li>
              ))}
            </ul>
            {currentPlan === 'pro' ? (
              <div className="py-4 text-center text-xs font-black uppercase tracking-widest text-[#D97706] border border-[#D97706]/20 rounded-lg bg-[var(--accent-amber-light)] relative z-10">
                👑 Current Plan
              </div>
            ) : (
              <div className="flex flex-col gap-2.5 relative z-10">
                <button
                  onClick={() => handleStartTrial('pro')}
                  disabled={isProcessing}
                  className="w-full bg-[#D97706] hover:bg-[#B45309] text-white flex items-center justify-center font-bold uppercase tracking-wider text-xs shadow-md rounded-lg cursor-pointer min-h-[44px]"
                >
                  <Crown size={14} className="inline mr-1" /> Start 14-Day Free Trial (₹2 Auth)
                </button>
                <button
                  onClick={() => handleUpgradeClick('pro')}
                  className="btn-secondary w-full flex items-center justify-center font-bold uppercase tracking-wider text-[11px] cursor-pointer min-h-[38px]"
                >
                  Prepay Term & Save →
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Razorpay Confirm Modal */}
        {showConfirmModal && selectedPlan && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0F172A]/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white border-t sm:border border-[var(--border-color)] rounded-t-lg sm:rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto no-scrollbar animate-in slide-in-from-bottom duration-300 shadow-xl relative">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-[var(--border-color)] rounded-full mt-3 sm:hidden" />
              
              {/* Header */}
              <div className="flex items-center justify-between p-6 sm:p-8 border-b border-[var(--border-color)] pt-10 sm:pt-8">
                <div>
                  <h3 className="text-xl font-extrabold tracking-tight flex items-center gap-3 text-[var(--fg-primary)]">
                    <CreditCard size={20} className="text-[var(--accent-indigo)]" />
                    Checkout
                  </h3>
                  <p className="text-[9px] text-[var(--fg-muted)] font-extrabold uppercase tracking-widest mt-1">Review your subscription</p>
                </div>
                <button
                  onClick={() => { setShowConfirmModal(false); setIsProcessing(false); }}
                  className="p-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--fg-muted)] hover:text-[var(--fg-primary)] cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                {/* Plan summary */}
                <div className="bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-lg p-6 space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[var(--fg-secondary)] font-bold uppercase tracking-wider">Plan</span>
                    <span className="font-extrabold uppercase bg-white border border-[var(--border-color)] px-3 py-1 rounded-lg text-[var(--fg-primary)]">{selectedPlan}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[var(--fg-secondary)] font-bold uppercase tracking-wider">Duration</span>
                    <span className="text-[var(--fg-primary)] font-extrabold">{selectedTerm.label}</span>
                  </div>
                  
                  {appliedCoupon ? (
                    <div className="flex justify-between items-center py-3 border-y border-[var(--border-color)]">
                      <div className="flex items-center gap-2 text-[var(--accent-indigo)]">
                        <Tag size={14} />
                        <span className="text-xs font-black uppercase tracking-widest">{appliedCoupon.code}</span>
                      </div>
                      <span className="text-sm font-black text-[var(--accent-indigo)] font-mono-ui">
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
                        className="flex-1 bg-white border border-[var(--border-color)] rounded-lg px-4 py-2.5 text-xs font-bold uppercase tracking-widest outline-none focus:border-[var(--accent-indigo)] transition-all placeholder:text-[var(--fg-muted)] text-[var(--fg-primary)] min-h-[44px]"
                      />
                      <button
                        onClick={handleApplyCoupon}
                        disabled={isValidatingCoupon || !couponCode}
                        className="px-6 py-2.5 bg-[var(--accent-indigo)] hover:bg-[#1E1B4B]/90 text-white rounded-lg text-[10px] font-bold uppercase tracking-widest disabled:opacity-35 transition-all cursor-pointer shadow-sm min-h-[44px]"
                      >
                        {isValidatingCoupon ? <Loader2 size={14} className="animate-spin" /> : 'Apply'}
                      </button>
                    </div>
                  )}

                  <div className="pt-4 flex justify-between items-end border-t border-[var(--border-color)] mt-4">
                    <div>
                      <p className="text-[10px] text-[var(--fg-muted)] font-black uppercase tracking-[0.2em] mb-1">Total Payable</p>
                      <span className="text-3xl font-extrabold tracking-tighter text-[var(--fg-primary)] font-mono-ui">₹{calculatePrice(selectedPlan, selectedTerm, appliedCoupon)}</span>
                    </div>
                  </div>
                  <div className="pt-2 flex items-center gap-3">
                    <input 
                      type="checkbox" 
                      id="autoRenew"
                      checked={autoRenew} 
                      onChange={(e) => setAutoRenew(e.target.checked)} 
                      className="w-4 h-4 rounded border-[var(--border-color)] bg-white text-[var(--accent-indigo)] focus:ring-[var(--accent-indigo)] focus:ring-offset-0 cursor-pointer min-h-[44px]" 
                    />
                    <label htmlFor="autoRenew" className="text-xs text-[var(--fg-secondary)] font-bold cursor-pointer select-none">
                      Enable Autopay (Recurring payment optional)
                    </label>
                  </div>
                </div>

                <div className="space-y-4">
                  <button
                    id="pay-now-btn"
                    onClick={handleRazorpayPayment}
                    disabled={isProcessing}
                    className="w-full bg-[var(--fg-primary)] hover:bg-[#000000] text-white disabled:bg-[var(--bg-surface)] disabled:text-[var(--fg-muted)] py-3 rounded-lg font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-3 transition-all shadow-sm active:scale-95 cursor-pointer border border-[var(--fg-primary)] min-h-[44px]"
                  >
                    {isProcessing ? (
                      <><Loader2 size={16} className="animate-spin" /> Connecting...</>
                    ) : (
                      <><CreditCard size={16} /> Secure Checkout</>
                    )}
                  </button>

                  <p className="text-[9px] text-center text-[var(--fg-muted)] font-bold uppercase tracking-widest flex items-center justify-center gap-1.5">
                    <Shield size={11} className="text-[var(--fg-muted)]" />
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
