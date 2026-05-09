'use client';

import { useAuth } from '@/lib/auth-context';
import { Crown, Check, ArrowRight, Sparkles, Zap, Shield, TrendingUp } from 'lucide-react';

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
  const { userData } = useAuth();
  
  const currentPlan = userData?.plan || 'none';
  
  const getPlanIcon = () => {
    switch(currentPlan) {
      case 'pro': return <Crown size={24} className="text-amber-400" />;
      case 'growth': return <TrendingUp size={24} className="text-emerald-400" />;
      case 'basic': return <Zap size={24} className="text-indigo-400" />;
      default: return <Zap size={24} className="text-slate-400" />;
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
      case 'basic': return 'bg-gradient-to-br from-indigo-500/20 to-purple-500/20';
      default: return 'bg-slate-800';
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold">Billing</h1>
        <p className="text-slate-400 text-sm mt-1">Manage your subscription and plan</p>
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
              <p className="text-sm text-slate-400">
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
        <div className={`pricing-card ${currentPlan === 'basic' ? 'border-indigo-500/30 bg-indigo-500/5' : ''}`}>
          {currentPlan === 'basic' && (
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <span className="px-4 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-xs font-semibold text-indigo-300">
                Current Plan
              </span>
            </div>
          )}
          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-1 flex items-center gap-2">
              <Zap size={18} className="text-indigo-400" />
              Basic
            </h3>
            <p className="text-sm text-slate-400">Perfect for getting started</p>
          </div>
          <div className="mb-8">
            <span className="text-4xl font-bold">₹499</span>
            <span className="text-slate-400 ml-2 text-sm">/month</span>
          </div>
          <ul className="space-y-3 mb-8">
            {basicFeatures.map((f, i) => (
              <li key={i} className="flex items-center gap-3 text-sm text-slate-300">
                <Check size={16} className="text-indigo-400 shrink-0" />
                {f}
              </li>
            ))}
          </ul>
          {currentPlan === 'basic' ? (
            <div className="py-3 text-center text-sm text-slate-500 border border-white/10 rounded-xl">
              Your current plan
            </div>
          ) : (
            <button className="btn-secondary w-full">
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
            <p className="text-sm text-slate-400">For growing sellers</p>
          </div>
          <div className="mb-8">
            <span className="text-4xl font-bold">₹1,499</span>
            <span className="text-slate-400 ml-2 text-sm">/month</span>
          </div>
          <ul className="space-y-3 mb-8">
            {growthFeatures.map((f, i) => (
              <li key={i} className="flex items-center gap-3 text-sm text-slate-300">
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
            <button className="btn-primary w-full">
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
            <p className="text-sm text-slate-400">For serious sellers</p>
          </div>
          <div className="mb-8">
            <span className="text-4xl font-bold">₹3,499</span>
            <span className="text-slate-400 ml-2 text-sm">/month</span>
          </div>
          <ul className="space-y-3 mb-8">
            {proFeatures.map((f, i) => (
              <li key={i} className="flex items-center gap-3 text-sm text-slate-300">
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
             <button className="btn-secondary w-full">
               <Sparkles size={16} /> Upgrade to Pro <ArrowRight size={16} />
             </button>
          )}
        </div>
      </div>
    </div>
  );
}
