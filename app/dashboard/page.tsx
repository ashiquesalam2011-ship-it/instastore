'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { getStore, getProducts, getOrders, StoreData } from '@/lib/store-operations';
import {
  Package, ClipboardList, Link2, Crown, ExternalLink, Copy,
  TrendingUp, ArrowRight, Store, Palette, ShoppingBag, Settings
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
        <div className="w-10 h-10 border-2 border-[#dc143c]/10 border-t-[#dc143c] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight mb-2 text-white">
            Hi, <span className="text-[#dc143c]">{user?.displayName?.split(' ')[0] || 'Seller'}</span> 👋
          </h1>
          <p className="text-[#a8908a] font-medium">
            Here is a quick look at how your store is doing today.
          </p>
        </div>
        {storeUrl && (
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs font-bold text-green-400 uppercase tracking-widest">Store is Live</span>
            </div>
          </div>
        )}
      </div>

      {/* No store yet */}
      {!store && (
        <div className="glass-card p-10 sm:p-16 text-center border-[#dc143c]/20">
          <div className="w-16 h-16 rounded-2xl bg-[#dc143c]/10 flex items-center justify-center mx-auto mb-6 border border-[#dc143c]/20">
            <Store size={32} className="text-[#dc143c]" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Create Your Store</h2>
          <p className="text-[#a8908a] font-medium mb-8 max-w-sm mx-auto">
            You haven't set up your store yet. Start now to begin selling on Instagram.
          </p>
          <Link href="/dashboard/store" className="btn-primary px-10">
            Setup Store <ArrowRight size={18} />
          </Link>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-6 hover:border-white/10 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <Package size={20} className="text-blue-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white mb-1">{totalProducts}</p>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#a8908a]">Total Products</p>
        </div>

        <div className="glass-card p-6 hover:border-white/10 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center">
              <ShoppingBag size={20} className="text-green-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white mb-1">{totalOrders}</p>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#a8908a]">Total Orders</p>
        </div>

        <div className="glass-card p-6 hover:border-white/10 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-[#dc143c]/10 flex items-center justify-center">
              <Link2 size={20} className="text-[#dc143c]" />
            </div>
            {storeUrl && (
              <button onClick={copyLink} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
                <Copy size={14} />
              </button>
            )}
          </div>
          <div className="min-h-[2.5rem] flex flex-col justify-center">
            {storeUrl ? (
              <a href={storeUrl} target="_blank" rel="noopener noreferrer" className="text-white hover:text-[#dc143c] font-bold flex items-center gap-2 transition-colors">
                <span className="truncate max-w-[120px]">/{store?.slug}</span>
                <ExternalLink size={14} />
              </a>
            ) : (
              <span className="text-[#a8908a] font-bold">No link yet</span>
            )}
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#a8908a] mt-1">Store Link</p>
        </div>

        <div className="glass-card p-6 hover:border-white/10 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
              <Crown size={20} className="text-amber-400" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white capitalize mb-1">{userData?.plan || 'Free'}</p>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#a8908a]">Current Plan</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
         <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#dc143c] mb-6">Quick Actions</h3>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link href="/dashboard/products" className="glass-card p-6 group hover:border-[#dc143c]/30 transition-all">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#dc143c]/10 flex items-center justify-center border border-[#dc143c]/20 group-hover:bg-[#dc143c]/20 transition-colors">
                <Package size={24} className="text-[#dc143c]" />
              </div>
              <div>
                <h3 className="font-bold text-white">Manage Products</h3>
                <p className="text-xs text-[#a8908a]">Add or edit your products</p>
              </div>
            </div>
          </Link>

          <Link href="/dashboard/design" className="glass-card p-6 group hover:border-[#daa520]/30 transition-all">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#daa520]/10 flex items-center justify-center border border-[#daa520]/20 group-hover:bg-[#daa520]/20 transition-colors">
                <Palette size={24} className="text-[#daa520]" />
              </div>
              <div>
                <h3 className="font-bold text-white">Store Design</h3>
                <p className="text-xs text-[#a8908a]">Change colors and fonts</p>
              </div>
            </div>
          </Link>

          <Link href="/dashboard/store" className="glass-card p-6 group hover:border-indigo-500/30 transition-all">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 group-hover:bg-indigo-500/20 transition-colors">
                <Settings size={24} className="text-indigo-400" />
              </div>
              <div>
                <h3 className="font-bold text-white">Store Settings</h3>
                <p className="text-xs text-[#a8908a]">Update contact info</p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
