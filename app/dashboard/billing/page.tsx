'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Crown, Check, ArrowRight, Sparkles, Zap, Shield, TrendingUp, X, QrCode, Smartphone, Loader2 } from 'lucide-react';
import { db } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import Image from 'next/image';
import { toast } from 'react-hot-toast';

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

export default function BillingPage() {
  const { user, userData } = useAuth();
  
  const currentPlan = userData?.plan || 'none';
  
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const planPrices: Record<string, number> = {
    basic: 499,
    growth: 1499,
    pro: 3499
  };

  const handleUpgradeClick = (plan: string) => {
    setSelectedPlan(plan);
    setShowPaymentModal(true);
  };

  const handleConfirmPayment = async () => {
    if (!user || !selectedPlan) return;
    
    setIsProcessing(true);
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        plan: selectedPlan
      });
      
      toast.success(`Successfully upgraded to ${selectedPlan.toUpperCase()} plan!`);
      setShowPaymentModal(false);
      // Reload to reflect changes globally
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error) {
      console.error("Error updating plan:", error);
      toast.error("Failed to update plan. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const getPlanIcon = () => {
    switch(currentPlan) {
      case 'pro': return <Crown size={24} className="text-amber-400" />;
      case 'growth': return <TrendingUp size={24} className="text-emerald-400" />;
      case 'basic': return <Zap size={24} className="text-white" />;
      default: return <Zap size={24} className="text-zinc-400" />;
    }
  };

  const getPlanName = () => {
    switch(currentPlan) {
      case 'pro': return 'Pro Plan';
      case 'growth': return 'Growth Plan';
      case 'basic': return 'Basic Plan';
      default: return 'No Active Plan';
    }
  };

  const getPlanDesc = () => {
    switch(currentPlan) {
      case 'pro': return '₹3499/month • Up to 100 products & UPI';
      case 'growth': return '₹1499/month • Up to 50 products';
      case 'basic': return '₹499/month • Up to 20 products';
      default: return 'Please select a plan to activate your store link.';
    }
  };

  const getPlanColor = () => {
    switch(currentPlan) {
      case 'pro': return 'bg-gradient-to-br from-amber-500/20 to-yellow-500/20';
      case 'growth': return 'bg-gradient-to-br from-emerald-500/20 to-teal-500/20';
      case 'basic': return 'bg-gradient-to-br from-white/20 to-zinc-500/20';
      default: return 'bg-zinc-800';
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold">Billing</h1>
        <p className="text-zinc-400 text-sm mt-1">Manage your subscription and plan</p>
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
              <p className="text-sm text-zinc-400">
                {getPlanDesc()}
              </p>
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
            <span className="text-4xl font-bold">₹499</span>
            <span className="text-zinc-400 ml-2 text-sm">/month</span>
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
            <button onClick={() => handleUpgradeClick('basic')} className="btn-secondary w-full">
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
            <span className="text-4xl font-bold">₹1,499</span>
            <span className="text-zinc-400 ml-2 text-sm">/month</span>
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
            <button onClick={() => handleUpgradeClick('growth')} className="btn-primary w-full">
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
            <span className="text-4xl font-bold">₹3,499</span>
            <span className="text-zinc-400 ml-2 text-sm">/month</span>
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
             <button onClick={() => handleUpgradeClick('pro')} className="btn-secondary w-full">
               <Sparkles size={16} /> Upgrade to Pro <ArrowRight size={16} />
             </button>
          )}
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-white/10">
              <h3 className="text-lg font-bold">Upgrade to {selectedPlan.charAt(0).toUpperCase() + selectedPlan.slice(1)}</h3>
              <button 
                onClick={() => setShowPaymentModal(false)}
                className="p-2 rounded-xl hover:bg-white/5 transition-colors text-zinc-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              <div className="text-center mb-6">
                <p className="text-zinc-400 text-sm mb-1">Total Amount Payable</p>
                <div className="text-4xl font-bold text-white">₹{planPrices[selectedPlan]}</div>
              </div>

              <div className="space-y-6">
                {/* Desktop view: QR Code */}
                <div className="hidden sm:block">
                  <div className="bg-white p-4 rounded-xl w-48 h-48 mx-auto flex items-center justify-center relative">
                    <Image 
                      src="/upi_1778328778593 - Copy.png" 
                      alt="UPI QR Code" 
                      fill 
                      className="object-contain p-2"
                    />
                  </div>
                  <p className="text-center text-sm text-zinc-400 mt-4 flex items-center justify-center gap-2">
                    <QrCode size={16} /> Scan QR from your phone
                  </p>
                </div>

                {/* Mobile view: Deep Link & QR Code */}
                <div className="sm:hidden space-y-6">
                  <a 
                    href={`upi://pay?pa=7002386345@fam&pn=InstaStore&am=${planPrices[selectedPlan]}&cu=INR`}
                    className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-white text-black font-bold text-lg hover:bg-zinc-200 transition-colors"
                  >
                    <Smartphone size={20} />
                    Pay via UPI App
                  </a>
                  
                  <div className="relative flex items-center py-2">
                    <div className="flex-grow border-t border-white/10"></div>
                    <span className="flex-shrink-0 mx-4 text-zinc-500 text-sm">OR SCAN QR</span>
                    <div className="flex-grow border-t border-white/10"></div>
                  </div>

                  <div className="bg-white p-4 rounded-xl w-40 h-40 mx-auto flex items-center justify-center relative">
                    <Image 
                      src="/upi_1778328778593 - Copy.png" 
                      alt="UPI QR Code" 
                      fill 
                      className="object-contain p-2"
                    />
                  </div>
                </div>

                <div className="text-center text-sm text-zinc-500">
                  UPI ID: <span className="text-white font-medium">7002386345@fam</span>
                </div>

                {/* Action Buttons */}
                <div className="pt-4 border-t border-white/10 space-y-3">
                  <button 
                    onClick={handleConfirmPayment}
                    disabled={isProcessing}
                    className="btn-primary w-full flex items-center justify-center gap-2 !py-4"
                  >
                    {isProcessing ? (
                      <><Loader2 size={18} className="animate-spin" /> Verifying Payment...</>
                    ) : (
                      <>I have paid ₹{planPrices[selectedPlan]}</>
                    )}
                  </button>
                  <p className="text-xs text-center text-zinc-500">
                    Your plan will be activated immediately after confirmation.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
