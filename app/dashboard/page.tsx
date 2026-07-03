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

  const [storeUrl, setStoreUrl] = useState('');

  useEffect(() => {
    if (store?.slug && typeof window !== 'undefined') {
      const host = window.location.host;
      const protocol = window.location.protocol;
      if (host.includes('localhost')) {
        setStoreUrl(`${protocol}//${store.slug}.localhost:3000`);
      } else {
        setStoreUrl(`${protocol}//${store.slug}.instant-store.in`);
      }
    } else {
      setStoreUrl('');
    }
  }, [store]);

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
    <div className="space-y-6 md:space-y-10 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-1 md:mb-2 text-white">
            Hi, <span className="text-[#dc143c]">{user?.displayName?.split(' ')[0] || 'Seller'}</span> 👋
          </h1>
          <p className="text-xs md:text-sm text-[#a8908a] font-medium">
            Quick look at your store activity.
          </p>
        </div>
        {storeUrl && (
          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-bold text-green-400 uppercase tracking-widest">Live</span>
            </div>
          </div>
        )}
      </div>

      {/* No store yet */}
      {!store && (
        <div className="glass-card p-8 md:p-16 text-center border-[#dc143c]/20">
          <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-[#dc143c]/10 flex items-center justify-center mx-auto mb-6 border border-[#dc143c]/20">
            <Store size={28} className="text-[#dc143c]" />
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-white mb-3">Create Your Store</h2>
          <p className="text-xs md:text-sm text-[#a8908a] font-medium mb-6 md:mb-8 max-w-sm mx-auto">
            Setup your store to start selling on Instagram.
          </p>
          <Link href="/dashboard/store" className="btn-primary w-full md:w-auto px-10 py-3.5 text-sm">
            Setup Store <ArrowRight size={18} />
          </Link>
        </div>
      )}

      {/* Stats Grid - 2 columns on mobile */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
        <div className="glass-card p-4 md:p-6 hover:border-white/10 transition-colors">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <Package size={18} className="text-blue-400" />
            </div>
          </div>
          <p className="text-2xl md:text-3xl font-bold text-white mb-1">{totalProducts}</p>
          <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-[#a8908a]">Products</p>
        </div>

        <div className="glass-card p-4 md:p-6 hover:border-white/10 transition-colors">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-green-500/10 flex items-center justify-center">
              <ShoppingBag size={18} className="text-green-400" />
            </div>
          </div>
          <p className="text-2xl md:text-3xl font-bold text-white mb-1">{totalOrders}</p>
          <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-[#a8908a]">Orders</p>
        </div>

        <div className="glass-card p-4 md:p-6 hover:border-white/10 transition-colors">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-[#dc143c]/10 flex items-center justify-center">
              <Link2 size={18} className="text-[#dc143c]" />
            </div>
            {storeUrl && (
              <button onClick={copyLink} className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
                <Copy size={12} />
              </button>
            )}
          </div>
          <div className="min-h-[2rem] flex flex-col justify-center">
            {storeUrl ? (
              <a href={storeUrl} target="_blank" rel="noopener noreferrer" className="text-white hover:text-[#dc143c] font-bold flex items-center gap-1.5 transition-colors text-xs md:text-sm">
                <span className="truncate max-w-[80px] md:max-w-[120px]">/{store?.slug}</span>
                <ExternalLink size={12} />
              </a>
            ) : (
              <span className="text-[#a8908a] font-bold text-xs">No link</span>
            )}
          </div>
          <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-[#a8908a] mt-1">Link</p>
        </div>

        <div className="glass-card p-4 md:p-6 hover:border-white/10 transition-colors">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
              <Crown size={18} className="text-amber-400" />
            </div>
          </div>
          <p className="text-xl md:text-2xl font-bold text-white capitalize mb-1 truncate">{userData?.plan || 'Free'}</p>
          <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-[#a8908a]">Plan</p>
        </div>
      </div>

      {/* Quick Actions - 2 columns on mobile */}
      <div>
         <h3 className="text-[10px] font-black uppercase tracking-widest text-[#dc143c] mb-4 md:mb-6">Management</h3>
         <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
          <Link href="/dashboard/products" className="glass-card p-4 md:p-6 group hover:border-[#dc143c]/30 transition-all flex flex-col items-center text-center">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-[#dc143c]/10 flex items-center justify-center border border-[#dc143c]/20 group-hover:bg-[#dc143c]/20 transition-colors mb-3">
              <Package size={20} className="text-[#dc143c]" />
            </div>
            <div>
              <h3 className="font-bold text-white text-[10px] md:text-base">Products</h3>
              <p className="text-[8px] md:text-xs text-[#a8908a] mt-1">Inventory</p>
            </div>
          </Link>

          <Link href="/dashboard/design" className="glass-card p-4 md:p-6 group hover:border-[#daa520]/30 transition-all flex flex-col items-center text-center">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-[#daa520]/10 flex items-center justify-center border border-[#daa520]/20 group-hover:bg-[#daa520]/20 transition-colors mb-3">
              <Palette size={20} className="text-[#daa520]" />
            </div>
            <div>
              <h3 className="font-bold text-white text-[10px] md:text-base">Design</h3>
              <p className="text-[8px] md:text-xs text-[#a8908a] mt-1">Visuals</p>
            </div>
          </Link>

          <Link href="/dashboard/store" className="glass-card p-4 md:p-6 group hover:border-indigo-500/30 transition-all flex flex-col items-center text-center col-span-2 md:col-span-1">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 group-hover:bg-indigo-500/20 transition-colors mb-3">
              <Settings size={20} className="text-indigo-400" />
            </div>
            <div>
              <h3 className="font-bold text-white text-[10px] md:text-base">Settings</h3>
              <p className="text-[8px] md:text-xs text-[#a8908a] mt-1">Contact Info</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
