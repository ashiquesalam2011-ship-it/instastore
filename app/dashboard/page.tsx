'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { getStore, getProducts, getOrders, StoreData } from '@/lib/store-operations';
import {
  Package, ClipboardList, Link2, Crown, ExternalLink, Copy,
  TrendingUp, ArrowRight, Store, Sparkles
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
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-3 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">
          Welcome back, <span className="gradient-text">{user?.displayName?.split(' ')[0] || 'there'}</span> 👋
        </h1>
        <p className="text-slate-400 text-sm">Here&apos;s what&apos;s happening with your store today.</p>
      </div>

      {/* No store yet */}
      {!store && (
        <div className="glass-card p-8 sm:p-12 text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center mx-auto mb-5">
            <Store size={28} className="text-indigo-400" />
          </div>
          <h2 className="text-xl font-bold mb-2">Set up your store</h2>
          <p className="text-slate-400 text-sm mb-6 max-w-md mx-auto">
            You haven&apos;t created a store yet. Set up your store details to get your shareable link.
          </p>
          <Link href="/dashboard/store" className="btn-primary">
            Create Store <ArrowRight size={16} />
          </Link>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger-children">
        <div className="stat-card">
          <div className="flex items-center justify-between mb-4">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center">
              <Package size={20} className="text-blue-400" />
            </div>
            <TrendingUp size={16} className="text-green-400" />
          </div>
          <p className="text-2xl font-bold">{totalProducts}</p>
          <p className="text-sm text-slate-400 mt-1">Total Products</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between mb-4">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center">
              <ClipboardList size={20} className="text-green-400" />
            </div>
            <TrendingUp size={16} className="text-green-400" />
          </div>
          <p className="text-2xl font-bold">{totalOrders}</p>
          <p className="text-sm text-slate-400 mt-1">Total Orders</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between mb-4">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center">
              <Link2 size={20} className="text-indigo-400" />
            </div>
            {storeUrl && userData?.plan !== 'none' && (
              <button onClick={copyLink} className="text-slate-400 hover:text-white transition-colors">
                <Copy size={16} />
              </button>
            )}
          </div>
          <p className="text-sm font-medium truncate">
            {userData?.plan === 'none' ? (
              <Link href="/dashboard/billing" className="text-amber-400 hover:text-amber-300 text-xs">Activate plan to get link</Link>
            ) : storeUrl ? (
              <a href={storeUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                {store?.slug} <ExternalLink size={12} />
              </a>
            ) : (
              <span className="text-slate-500">Not created yet</span>
            )}
          </p>
          <p className="text-sm text-slate-400 mt-1">Store Link</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between mb-4">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500/20 to-yellow-500/20 flex items-center justify-center">
              <Crown size={20} className="text-amber-400" />
            </div>
            <Sparkles size={16} className="text-amber-400" />
          </div>
          <p className="text-lg font-bold capitalize">{userData?.plan || 'Starter'}</p>
          <p className="text-sm text-slate-400 mt-1">Current Plan</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link href="/dashboard/products" className="glass-card p-6 group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Package size={22} className="text-indigo-400" />
            </div>
            <div>
              <h3 className="font-semibold">Add Products</h3>
              <p className="text-xs text-slate-400">Add products to your catalog</p>
            </div>
          </div>
        </Link>
        <Link href="/dashboard/design" className="glass-card p-6 group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500/20 to-rose-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Sparkles size={22} className="text-pink-400" />
            </div>
            <div>
              <h3 className="font-semibold">Customize Design</h3>
              <p className="text-xs text-slate-400">Personalize your store look</p>
            </div>
          </div>
        </Link>
        <Link href="/dashboard/store" className="glass-card p-6 group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Store size={22} className="text-green-400" />
            </div>
            <div>
              <h3 className="font-semibold">Store Settings</h3>
              <p className="text-xs text-slate-400">Update store information</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
