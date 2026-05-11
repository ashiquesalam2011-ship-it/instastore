'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { getStore, getProducts, getOrders, StoreData } from '@/lib/store-operations';
import {
  Package, ClipboardList, Link2, Crown, ExternalLink, Copy,
  TrendingUp, ArrowRight, Store, Sparkles, Rocket, Palette
} from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function OverviewPage() {
  const { user, userData } = useAuth();
  const [store, setStore] = useState<StoreData | null>(null);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!userData?.storeId) {
        setLoading(false);
        return;
      }
      try {
        const storeData = await getStore(userData.storeId);
        setStore(storeData);
        if (storeData) {
          const products = await getProducts(storeData.id);
          setTotalProducts(products.length);
          const orders = await getOrders(storeData.id);
          setTotalOrders(orders.length);
        }
      } catch {
        // Silently handle errors
      }
      setLoading(false);
    };
    fetchData();
  }, [userData]);

  const storeUrl = store?.slug ? `https://instant-store.in/customerstore/${store.slug}` : '';

  const copyLink = () => {
    if (storeUrl) {
      navigator.clipboard.writeText(storeUrl);
      toast.success('Store link copied!');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="relative">
          <div className="w-12 h-12 border-2 border-violet-500/20 border-t-violet-500 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight mb-3">
            Welcome back, <span className="text-gradient">{user?.displayName?.split(' ')[0] || 'Partner'}</span> 👋
          </h1>
          <p className="text-zinc-400 font-medium max-w-md">
            Your commerce engine is running smoothly. Here is your performance overview.
          </p>
        </div>
        {storeUrl && (
           <div className="flex items-center gap-3">
              <div className="px-5 py-3 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-3">
                 <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                 <span className="text-sm font-bold text-zinc-300">Store Live</span>
              </div>
           </div>
        )}
      </div>

      {/* No store yet - Premium CTA */}
      {!store && (
        <div className="glass-card p-10 sm:p-16 text-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-600/10 to-indigo-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
          <div className="relative z-10">
            <div className="w-20 h-20 rounded-[2rem] bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-violet-500/20 group-hover:scale-110 transition-transform duration-500">
              <Rocket size={32} className="text-white" />
            </div>
            <h2 className="text-3xl font-black mb-4 tracking-tight">Launch Your Empire</h2>
            <p className="text-zinc-400 font-medium mb-10 max-w-lg mx-auto leading-relaxed">
              You're just one step away from transforming your Instagram into a high-conversion automated storefront.
            </p>
            <Link href="/dashboard/store" className="btn-primary !px-10 !py-4 shadow-2xl shadow-violet-500/20">
              Initialize Store <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-8 group hover:border-white/10 transition-colors">
          <div className="flex items-center justify-between mb-6">
            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Package size={24} className="text-blue-400" />
            </div>
            <TrendingUp size={20} className="text-emerald-400 opacity-50" />
          </div>
          <p className="text-4xl font-black mb-2">{totalProducts}</p>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-zinc-500">Catalog Size</p>
        </div>

        <div className="glass-card p-8 group hover:border-white/10 transition-colors">
          <div className="flex items-center justify-between mb-6">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <ClipboardList size={24} className="text-emerald-400" />
            </div>
            <TrendingUp size={20} className="text-emerald-400 opacity-50" />
          </div>
          <p className="text-4xl font-black mb-2">{totalOrders}</p>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-zinc-500">Total Sales</p>
        </div>

        <div className="glass-card p-8 group hover:border-white/10 transition-colors col-span-1 lg:col-span-1">
          <div className="flex items-center justify-between mb-6">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Link2 size={24} className="text-indigo-400" />
            </div>
            {storeUrl && userData?.plan !== 'none' && (
              <button onClick={copyLink} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
                <Copy size={14} />
              </button>
            )}
          </div>
          <div className="min-h-[3rem] flex flex-col justify-center">
            {userData?.plan === 'none' ? (
              <Link href="/dashboard/billing" className="text-amber-400 hover:text-amber-300 text-sm font-bold flex items-center gap-2">
                 Upgrade to deploy <ArrowRight size={14} />
              </Link>
            ) : storeUrl ? (
              <a href={storeUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-2 group/link">
                <span className="truncate max-w-[120px]">{store?.slug}</span>
                <ExternalLink size={14} className="group-hover/link:translate-x-1 group-hover/link:-translate-y-1 transition-transform" />
              </a>
            ) : (
              <span className="text-zinc-600 font-bold">Draft Mode</span>
            )}
          </div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-zinc-500 mt-2">Public Link</p>
        </div>

        <div className="glass-card p-8 group hover:border-white/10 transition-colors">
          <div className="flex items-center justify-between mb-6">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Crown size={24} className="text-amber-400" />
            </div>
            <Sparkles size={20} className="text-amber-400/50" />
          </div>
          <p className="text-2xl font-black capitalize mb-2">{userData?.plan || 'Starter'}</p>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-zinc-500">Tier Status</p>
        </div>
      </div>

      {/* Quick Actions - High Impact Grid */}
      <div>
         <h3 className="text-sm font-black uppercase tracking-[0.3em] text-zinc-500 mb-6">Operations Center</h3>
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link href="/dashboard/products" className="glass-card p-8 group hover:-translate-y-2 transition-all duration-500">
            <div className="flex flex-col gap-6">
              <div className="w-14 h-14 rounded-[1.25rem] bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-xl shadow-violet-500/10 group-hover:rotate-6 transition-transform">
                <Package size={28} className="text-white" />
              </div>
              <div>
                <h3 className="text-xl font-black mb-2 tracking-tight">Inventory</h3>
                <p className="text-sm text-zinc-400 font-medium">Add, update, and manage your luxury product catalog.</p>
              </div>
            </div>
          </Link>

          <Link href="/dashboard/design" className="glass-card p-8 group hover:-translate-y-2 transition-all duration-500">
            <div className="flex flex-col gap-6">
              <div className="w-14 h-14 rounded-[1.25rem] bg-gradient-to-br from-pink-600 to-rose-600 flex items-center justify-center shadow-xl shadow-rose-500/10 group-hover:rotate-6 transition-transform">
                <Palette size={28} className="text-white" />
              </div>
              <div>
                <h3 className="text-xl font-black mb-2 tracking-tight">Visuals</h3>
                <p className="text-sm text-zinc-400 font-medium">Refine your brand aesthetic and storefront layout.</p>
              </div>
            </div>
          </Link>

          <Link href="/dashboard/store" className="glass-card p-8 group hover:-translate-y-2 transition-all duration-500">
            <div className="flex flex-col gap-6">
              <div className="w-14 h-14 rounded-[1.25rem] bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center shadow-xl shadow-emerald-500/10 group-hover:rotate-6 transition-transform">
                <Store size={28} className="text-white" />
              </div>
              <div>
                <h3 className="text-xl font-black mb-2 tracking-tight">Governance</h3>
                <p className="text-sm text-zinc-400 font-medium">Control store credentials and global configurations.</p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
