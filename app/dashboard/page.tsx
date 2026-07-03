'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect, useState } from 'react';
import { getStore, getProducts, getOrders, StoreData } from '@/lib/store-operations';
import {
  Package, ClipboardList, Link2, Crown, ExternalLink, Copy,
  ArrowRight, Store, Palette, ShoppingBag, Settings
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
        <div className="w-10 h-10 border-2 border-slate-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 md:space-y-10 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-1 md:mb-2 text-slate-900 uppercase">
            Hi, <span className="text-indigo-600">{user?.displayName?.split(' ')[0] || 'Seller'}</span> 👋
          </h1>
          <p className="text-xs md:text-sm text-slate-500 font-bold">
            Quick look at your store activity.
          </p>
        </div>
        {storeUrl && (
          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Live</span>
            </div>
          </div>
        )}
      </div>

      {/* No store yet */}
      {!store && (
        <div className="glass-card p-8 md:p-16 text-center border-indigo-100 bg-white">
          <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-indigo-50 flex items-center justify-center mx-auto mb-6 border border-indigo-100 shadow-sm">
            <Store size={28} className="text-indigo-600" />
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-3">Create Your Store</h2>
          <p className="text-xs md:text-sm text-slate-500 font-bold mb-6 md:mb-8 max-w-sm mx-auto">
            Setup your store to start selling on Instagram.
          </p>
          <Link href="/dashboard/store" className="btn-primary w-full md:w-auto px-10 py-3.5 text-sm">
            Setup Store <ArrowRight size={18} />
          </Link>
        </div>
      )}

      {/* Stats Grid - 2 columns on mobile */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
        <div className="glass-card p-4 md:p-6 hover:border-slate-200 transition-colors bg-white">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-blue-50 flex items-center justify-center">
              <Package size={18} className="text-blue-600" />
            </div>
          </div>
          <p className="text-2xl md:text-3xl font-extrabold text-slate-800 mb-1">{totalProducts}</p>
          <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400">Products</p>
        </div>

        <div className="glass-card p-4 md:p-6 hover:border-slate-200 transition-colors bg-white">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-emerald-50 flex items-center justify-center">
              <ShoppingBag size={18} className="text-emerald-600" />
            </div>
          </div>
          <p className="text-2xl md:text-3xl font-extrabold text-slate-800 mb-1">{totalOrders}</p>
          <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400">Orders</p>
        </div>

        <div className="glass-card p-4 md:p-6 hover:border-slate-200 transition-colors bg-white">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-indigo-50 flex items-center justify-center">
              <Link2 size={18} className="text-indigo-600" />
            </div>
            {storeUrl && (
              <button onClick={copyLink} className="w-7 h-7 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors cursor-pointer">
                <Copy size={12} />
              </button>
            )}
          </div>
          <div className="min-h-[2rem] flex flex-col justify-center">
            {storeUrl ? (
              <a href={storeUrl} target="_blank" rel="noopener noreferrer" className="text-slate-800 hover:text-indigo-600 font-extrabold flex items-center gap-1.5 transition-colors text-xs md:text-sm">
                <span className="truncate max-w-[80px] md:max-w-[120px] font-mono">/{store?.slug}</span>
                <ExternalLink size={12} />
              </a>
            ) : (
              <span className="text-slate-400 font-bold text-xs">No link</span>
            )}
          </div>
          <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Link</p>
        </div>

        <div className="glass-card p-4 md:p-6 hover:border-slate-200 transition-colors bg-white">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-amber-50 flex items-center justify-center">
              <Crown size={18} className="text-amber-600" />
            </div>
          </div>
          <p className="text-xl md:text-2xl font-extrabold text-slate-800 capitalize mb-1 truncate">{userData?.plan || 'Free'}</p>
          <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400">Plan</p>
        </div>
      </div>

      {/* Quick Actions - 2 columns on mobile */}
      <div>
         <h3 className="text-[10px] font-black uppercase tracking-widest text-indigo-600 mb-4 md:mb-6">Management</h3>
         <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
          <Link href="/dashboard/products" className="glass-card p-4 md:p-6 group hover:border-indigo-200 transition-all flex flex-col items-center text-center bg-white">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-indigo-50 flex items-center justify-center border border-indigo-100 group-hover:bg-indigo-100 transition-colors mb-3">
              <Package size={20} className="text-indigo-600" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-800 text-xs md:text-sm uppercase tracking-tight">Products</h3>
              <p className="text-[9px] md:text-xs text-slate-400 font-bold mt-1">Inventory</p>
            </div>
          </Link>

          <Link href="/dashboard/design" className="glass-card p-4 md:p-6 group hover:border-amber-200 transition-all flex flex-col items-center text-center bg-white">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-amber-50 flex items-center justify-center border border-amber-100 group-hover:bg-amber-100 transition-colors mb-3">
              <Palette size={20} className="text-amber-600" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-800 text-xs md:text-sm uppercase tracking-tight">Design</h3>
              <p className="text-[9px] md:text-xs text-slate-400 font-bold mt-1">Visuals</p>
            </div>
          </Link>

          <Link href="/dashboard/store" className="glass-card p-4 md:p-6 group hover:border-indigo-200 transition-all flex flex-col items-center text-center col-span-2 md:col-span-1 bg-white">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-indigo-50 flex items-center justify-center border border-indigo-100 group-hover:bg-indigo-100 transition-colors mb-3">
              <Settings size={20} className="text-indigo-600" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-800 text-xs md:text-sm uppercase tracking-tight">Settings</h3>
              <p className="text-[9px] md:text-xs text-slate-400 font-bold mt-1">Contact Info</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
