'use client';

import { useAuth } from '@/lib/auth-context';
import { Crown, Check, ArrowRight, Sparkles, Zap, Shield } from 'lucide-react';

const starterFeatures = [
  'Beautiful store website',
  'Product catalog',
  'WhatsApp orders',
  'Custom colors & branding',
  'Shareable store link',
  'Unlimited products',
];

const proFeatures = [
  'Everything in Starter',
  'Online UPI payments',
  'Order dashboard',
  'Payment tracking',
  'Priority support',
  'Analytics (coming soon)',
];

export default function BillingPage() {
  const { userData } = useAuth();
  const isPro = userData?.plan === 'pro';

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
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
              isPro
                ? 'bg-gradient-to-br from-amber-500/20 to-yellow-500/20'
                : 'bg-gradient-to-br from-indigo-500/20 to-purple-500/20'
            }`}>
              {isPro ? <Crown size={24} className="text-amber-400" /> : <Zap size={24} className="text-indigo-400" />}
            </div>
            <div>
              <h3 className="text-lg font-bold">{isPro ? 'Pro Plan' : 'Starter Plan'}</h3>
              <p className="text-sm text-slate-400">
                {isPro ? '₹499/month • All features unlocked' : 'Free forever • Basic features'}
              </p>
            </div>
          </div>
          {isPro ? (
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 border border-green-500/20">
              <Shield size={14} className="text-green-400" />
              <span className="text-sm text-green-400 font-medium">Active</span>
            </div>
          ) : (
            <span className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-slate-400">
              Free Plan
            </span>
          )}
        </div>
      </div>

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Starter */}
        <div className={`pricing-card ${!isPro ? 'border-indigo-500/30 bg-indigo-500/5' : ''}`}>
          {!isPro && (
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <span className="px-4 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-xs font-semibold text-indigo-300">
                Current Plan
              </span>
            </div>
          )}
          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-1 flex items-center gap-2">
              <Zap size={18} className="text-indigo-400" />
              Starter
            </h3>
            <p className="text-sm text-slate-400">Perfect for getting started</p>
          </div>
          <div className="mb-8">
            <span className="text-4xl font-bold">Free</span>
            <span className="text-slate-400 ml-2 text-sm">forever</span>
          </div>
          <ul className="space-y-3 mb-8">
            {starterFeatures.map((f, i) => (
              <li key={i} className="flex items-center gap-3 text-sm text-slate-300">
                <Check size={16} className="text-green-400 shrink-0" />
                {f}
              </li>
            ))}
          </ul>
          {!isPro && (
            <div className="py-3 text-center text-sm text-slate-500 border border-white/10 rounded-xl">
              Your current plan
            </div>
          )}
        </div>

        {/* Pro */}
        <div className={`pricing-card ${isPro ? 'popular border-amber-500/30' : 'popular'}`}>
          {isPro && (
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
            <span className="text-4xl font-bold">₹499</span>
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
          {!isPro ? (
            <button className="btn-primary w-full">
              <Sparkles size={16} /> Upgrade to Pro <ArrowRight size={16} />
            </button>
          ) : (
            <div className="py-3 text-center text-sm text-amber-400/70 border border-amber-500/20 rounded-xl bg-amber-500/5">
              ✨ You&apos;re on Pro!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
